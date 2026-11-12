import json
import logging
import sqlite3
from pathlib import Path
from typing import Callable, Optional

from openai import OpenAI
from config import (
    DB_PATH,
    LLM_REASONING_API_KEY,
    LLM_REASONING_MODEL,
    LLM_BASE_URL,
    LLM_TEMPERATURE,
    LLM_TOP_P,
    LLM_MAX_TOKENS,
    BASE_DIR
)
from db.schema import get_lecture, get_all_problems, upsert_lecture, get_connection
from pipeline.match_db import (
    find_candidates,
    store_candidates,
    build_problem_query,
    clear_lecture_matches
)
from pipeline.extract_concepts import get_llm_client, load_prompt
from pipeline.pipeline_version import compute_pipeline_hash

logger = logging.getLogger(__name__)


def auto_insert_discovered_problem(prob_data: dict, db_path: str | Path) -> str | None:
    """Inserts a newly discovered problem into the DB if not present."""
    if not prob_data or not isinstance(prob_data, dict):
        return None

    title = prob_data.get("title", "Discovered Problem")
    platform = prob_data.get("platform", "LeetCode")
    url = prob_data.get("url", "")
    difficulty = prob_data.get("difficulty", "Medium")
    patterns = prob_data.get("patterns", [])
    desc = prob_data.get("description", "")
    
    raw_id = prob_data.get("id") or title.lower().replace(" ", "-").replace("_", "-")
    prob_id = "".join(c for c in raw_id if c.isalnum() or c == "-")[:40]
    if not prob_id.startswith(("lc-", "gfg-", "auto-")):
        prob_id = f"auto-{prob_id}"

    conn = get_connection(db_path)
    cursor = conn.cursor()
    try:
        cursor.execute(
            """INSERT OR IGNORE INTO problems 
               (id, title, platform, url, difficulty, patterns, description)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (
                prob_id,
                title,
                platform,
                url,
                difficulty,
                json.dumps(patterns if isinstance(patterns, list) else []),
                desc
            )
        )
        conn.commit()
        logger.info(f"Auto-added problem to DB: {prob_id} - {title}")

        # Compute & store vector embedding for newly discovered problem
        try:
            from pipeline.embedding import embed_text, build_problem_document, invalidate_cache
            doc = build_problem_document({
                "id": prob_id,
                "title": title,
                "platform": platform,
                "difficulty": difficulty,
                "patterns": patterns,
                "description": desc
            })
            emb = embed_text(doc)
            cursor.execute("UPDATE problems SET embedding = ? WHERE id = ?", (emb.tobytes(), prob_id))
            conn.commit()
            invalidate_cache()
        except Exception as emb_err:
            logger.warning(f"Could not compute embedding for auto-discovered {prob_id}: {emb_err}")

        return prob_id
    except sqlite3.Error as e:
        logger.error(f"Failed to auto-insert problem {prob_id}: {e}")
        return None
    finally:
        conn.close()


PER_PROBLEM_TOP_K = 8

# Fields of an extracted problem that must not reach the step-3 prompt:
# a previous run's answer anchors the model, and generated code only adds tokens.
_PROMPT_EXCLUDED_FIELDS = {"matched_problem_id"}
_PROMPT_EXCLUDED_APPROACH_FIELDS = {"codes", "code"}


def problems_for_prompt(problems_discussed: list) -> list:
    """Copies problems_discussed without previous answers or generated code."""
    cleaned = []
    for p in problems_discussed:
        if not isinstance(p, dict):
            continue
        q = {k: v for k, v in p.items() if k not in _PROMPT_EXCLUDED_FIELDS}
        if isinstance(q.get("approaches"), list):
            q["approaches"] = [
                {k: v for k, v in a.items() if k not in _PROMPT_EXCLUDED_APPROACH_FIELDS} if isinstance(a, dict) else a
                for a in q["approaches"]
            ]
        cleaned.append(q)
    return cleaned


def build_candidate_blocks(
    problems_discussed: list,
    all_problems: list,
    lecture_patterns: list,
    top_k: int = PER_PROBLEM_TOP_K,
    db_path: str | Path = DB_PATH,
) -> tuple[str, dict[str, list]]:
    """
    Builds per-problem candidate retrieval blocks for unified concept analysis.
    Assigns ref p{i} to each problem dict in problems_discussed (p["ref"] = f"p{i}").
    Builds query with build_problem_query(p) (falls back to lecture topics/patterns if empty).
    Uses problem's own patterns if present, else lecture_patterns.
    Calls find_candidates(query, p_patterns, all_problems, top_k=top_k).
    Formats candidate string with one block per problem.
    Returns (cands_str, candidates_by_ref) where candidates_by_ref maps ref to candidate list.
    """
    candidates_by_ref: dict[str, list] = {}
    block_strings: list[str] = []

    for i, p in enumerate(problems_discussed):
        if not isinstance(p, dict):
            continue

        ref = f"p{i}"
        p["ref"] = ref

        query = build_problem_query(p)
        if not query.strip():
            query = " ".join(str(pat) for pat in lecture_patterns if pat)

        # Only the problem's own tags. The lecture-wide list mixes in every other problem's
        # topics and measurably hurts retrieval (evals: 15/20 vs 18/20 within the top 8).
        p_patterns = p.get("patterns")
        if p_patterns and isinstance(p_patterns, list):
            patterns_to_use = [str(x) for x in p_patterns if x]
        elif p_patterns and isinstance(p_patterns, str):
            patterns_to_use = [x.strip() for x in p_patterns.split(",") if x.strip()]
        else:
            patterns_to_use = []

        candidates = find_candidates(query, patterns_to_use, all_problems, top_k=top_k, db_path=db_path)
        candidates_by_ref[ref] = candidates

        desc = " ".join((p.get("description") or "").split())
        short_desc = desc[:200].strip()
        header = f"Problem {ref}: {short_desc}" if short_desc else f"Problem {ref}:"

        cand_lines = [header]
        for idx, c in enumerate(candidates, 1):
            platform = c.get("platform", "LeetCode")
            diff = c.get("difficulty", "")
            diff_str = f" ({diff})" if diff else ""
            c_pats = c.get("patterns", [])
            if isinstance(c_pats, list):
                pats_str = ", ".join(str(x) for x in c_pats if x)
            elif isinstance(c_pats, str):
                pats_str = c_pats
            else:
                pats_str = ""
            pat_suffix = f" | Patterns: {pats_str}" if pats_str else ""
            cand_lines.append(
                f"  {idx}. [{platform}] {c.get('problem_id', '')} — {c.get('title', '')}{diff_str}{pat_suffix}"
            )

        block_strings.append("\n".join(cand_lines))

    cands_str = "\n\n".join(block_strings)
    return cands_str, candidates_by_ref


def parse_matches(
    matches: list,
    problems_discussed: list,
    candidates_by_ref: dict[str, list]
) -> list[dict]:
    """
    Maps matches by problem_ref. If problem_ref is missing or unknown, logs warning
    and skips it (never falling back to list position).
    Validates best_match: if not in that problem's candidate list (by problem_id),
    treats as None/null, logs warning, and preserves reasoning.
    Sets problems_discussed[idx]["matched_problem_id"] = best_match.
    Returns validated matches list.
    """
    if candidates_by_ref is None:
        candidates_by_ref = {}

    prob_by_ref: dict[str, tuple[int, dict]] = {}
    for idx, p in enumerate(problems_discussed):
        if isinstance(p, dict):
            p["matched_problem_id"] = None
            ref = p.get("ref", f"p{idx}")
            prob_by_ref[ref] = (idx, p)

    validated_matches: list[dict] = []

    for m in matches:
        if not isinstance(m, dict):
            logger.warning(f"Match item is not a dict, skipping: {m}")
            continue

        ref = m.get("problem_ref")
        if not ref or not isinstance(ref, str):
            logger.warning(f"Match item missing problem_ref, skipping: {m}")
            continue

        if ref not in prob_by_ref:
            logger.warning(f"Unknown problem_ref '{ref}', skipping match: {m}")
            continue

        idx, prob = prob_by_ref[ref]
        best_match = m.get("best_match")

        cand_list = candidates_by_ref.get(ref, [])
        valid_cand_ids = {
            c.get("problem_id") for c in cand_list
            if isinstance(c, dict) and "problem_id" in c
        }

        if best_match:
            if best_match not in valid_cand_ids:
                logger.warning(
                    f"best_match '{best_match}' for problem_ref '{ref}' not in candidate list. "
                    f"Treating as None. Reasoning: {m.get('reasoning', '')}"
                )
                best_match = None
                m["best_match"] = None
        else:
            best_match = None
            m["best_match"] = None

        prob["matched_problem_id"] = best_match
        problems_discussed[idx]["matched_problem_id"] = best_match
        validated_matches.append(m)

    return validated_matches


def unified_concept_analysis(
    lecture_id: str,
    problems_discussed: list[dict],
    topics: list[str],
    techniques: list[str],
    all_problems: list[dict],
    course_context: str = "",
    stream_callback: Optional[Callable[[str], None]] = None,
    status_callback: Optional[Callable[[dict], None]] = None
) -> dict:
    """Runs a single unified LLM call for problem matching, concept ladders, and MCQs (optimized for speed)."""
    client = OpenAI(base_url=LLM_BASE_URL, api_key=LLM_REASONING_API_KEY)
    prompt_template = load_prompt("concept_building.txt")
    
    # Assign refs p0, p1, ... to problems_discussed and build per-problem candidate blocks
    for i, p in enumerate(problems_discussed):
        if isinstance(p, dict):
            p["ref"] = f"p{i}"

    lecture_patterns = list(dict.fromkeys(topics + techniques))
    cands_str, candidates_by_ref = build_candidate_blocks(
        problems_discussed, all_problems, lecture_patterns, top_k=PER_PROBLEM_TOP_K
    )

    ctx_str = course_context if course_context else f"Lecture ID: {lecture_id}"

    prompt = prompt_template.replace("{course_context}", ctx_str)\
                            .replace("{topics}", ", ".join(topics) if isinstance(topics, list) else str(topics))\
                            .replace("{techniques}", ", ".join(techniques) if isinstance(techniques, list) else str(techniques))\
                            .replace("{problems_discussed}", json.dumps(problems_for_prompt(problems_discussed), indent=2))\
                            .replace("{candidates}", cands_str)

    logger.info(f"Running unified concept analysis for {lecture_id}...")
    
    # Model reasoning configuration
    from pipeline.resilient_llm import execute_resilient_llm_call
    from config import LLM_NON_STREAMING_TIMEOUT, DATA_DIR

    recovery_buffer = DATA_DIR / "recovery" / f"{lecture_id}_step3_stream.txt"
    messages = [{"role": "user", "content": prompt}]

    # Let failures propagate: the runner retries the step, and process_identification
    # must not clear a lecture's existing matches after a call that produced nothing.
    parsed_result, raw_text = execute_resilient_llm_call(
        client=client,
        model=LLM_REASONING_MODEL,
        messages=messages,
        temperature=0.3,
        top_p=LLM_TOP_P,
        max_tokens=LLM_MAX_TOKENS,
        stream=True,
        stream_callback=stream_callback,
        status_callback=status_callback,
        non_streaming_timeout=LLM_NON_STREAMING_TIMEOUT,  # 7 minutes
        save_buffer_path=recovery_buffer,
        fallback_list_key="concept_ladder"
    )
    if not isinstance(parsed_result, dict):
        raise ValueError(f"Unified analysis for {lecture_id} returned {type(parsed_result).__name__}, expected a JSON object")
    parsed_result["candidates_by_ref"] = candidates_by_ref
    return parsed_result


def process_identification(
    lecture_id: str,
    course_context: str = "",
    stream_callback: Optional[Callable[[str], None]] = None,
    status_callback: Optional[Callable[[dict], None]] = None
) -> list[dict]:
    """Full pipeline step 3: loads extraction results, runs unified concept analysis, updates DB."""
    lecture = get_lecture(DB_PATH, lecture_id)
    if not lecture:
        raise ValueError(f"Lecture {lecture_id} not found in DB")
        
    problems_discussed = lecture.get("problems_discussed", [])
    topics = lecture.get("topics", [])
    techniques = lecture.get("techniques", [])
    all_problems = get_all_problems(DB_PATH)
    
    result_data = unified_concept_analysis(
        lecture_id=lecture_id,
        problems_discussed=problems_discussed,
        topics=topics,
        techniques=techniques,
        all_problems=all_problems,
        course_context=course_context,
        stream_callback=stream_callback,
        status_callback=status_callback
    )
    
    matches = result_data.get("matches", [])
    concept_ladder = result_data.get("concept_ladder", [])
    mcqs = result_data.get("mcqs", [])
    candidates_by_ref = result_data.get("candidates_by_ref") or {}

    # 1. Clear existing candidate matches for this lecture to prevent stale accumulation.
    # Safe here: unified_concept_analysis raises instead of returning an empty result.
    clear_lecture_matches(DB_PATH, lecture_id)

    # 2. Parse and validate matches against candidates by problem_ref
    validated_matches = parse_matches(matches, problems_discussed, candidates_by_ref)

    # Build ref lookup for problems_discussed
    prob_by_ref = {
        p.get("ref"): p for p in problems_discussed
        if isinstance(p, dict) and "ref" in p
    }

    # 3. Store validated candidate matches in DB automatically as confirmed=1
    for m in validated_matches:
        ref = m.get("problem_ref")
        prob = prob_by_ref.get(ref)
        orig_desc = m.get("original_desc", "Lecture problem")
        best_match = m.get("best_match")
        confidence = m.get("confidence", 0.8)
        reasoning = m.get("reasoning", "")

        if m.get("no_match_found") and m.get("suggested_new_problem"):
            new_id = auto_insert_discovered_problem(m["suggested_new_problem"], DB_PATH)
            if new_id:
                best_match = new_id
                if prob:
                    prob["matched_problem_id"] = new_id
                m["best_match"] = new_id

        ts_range = []
        if prob:
            ts_range = prob.get("timestamp_range", [])

        ts_start = ts_range[0] if len(ts_range) == 2 else ""
        ts_end = ts_range[1] if len(ts_range) == 2 else ""

        if best_match:
            store_candidates(
                lecture_id, orig_desc, [{
                    "problem_id": best_match,
                    "score": confidence,
                    "reasoning": reasoning
                }], DB_PATH, confirmed=1,
                timestamp_start=ts_start,
                timestamp_end=ts_end
            )

    # Auto-insert concept ladder problems to DB if missing
    for step in concept_ladder:
        auto_insert_discovered_problem(step, DB_PATH)

    # Update DB record with updated problems_discussed, concept_ladder, mcqs, and current pipeline_hash
    current_hash = compute_pipeline_hash()
    lecture["problems_discussed"] = problems_discussed
    lecture["concept_ladder"] = concept_ladder
    lecture["mcqs"] = mcqs
    lecture["pipeline_hash"] = current_hash
    lecture["status"] = "identified"
    upsert_lecture(DB_PATH, lecture)
    
    return validated_matches
