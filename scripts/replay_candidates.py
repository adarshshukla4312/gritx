#!/usr/bin/env python3
"""
scripts/replay_candidates.py

Replays candidate retrieval for real lecture problems from the baseline DB
(C:\\DSA\\dsa-tool\\data\\dsa_tool.db) against the GritX catalog (C:\\GritX\\data\\dsa_tool.db)
using the new per-problem query builder.

Compares top-8 retrieved candidates against frozen eval labels from evals/data/real.jsonl.
Free, pure local retrieval — zero LLM calls.
"""

from __future__ import annotations

import json
import sqlite3
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

# Ensure repository root is on sys.path
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from config import DB_PATH
from db.schema import get_all_problems
from pipeline.match_db import build_problem_query, find_candidates

OLD_DB_PATH = Path(r"C:\DSA\dsa-tool\data\dsa_tool.db")
EVAL_LABELS_PATH = REPO_ROOT / "evals" / "data" / "real.jsonl"
TOP_K = 8


def load_eval_labels(path: Path) -> Dict[tuple[str, int], Dict[str, Any]]:
    """Loads eval labels from real.jsonl keyed by (lecture_id, problem_index)."""
    labels: Dict[tuple[str, int], Dict[str, Any]] = {}
    if not path.exists():
        print(f"Warning: eval labels file not found at {path}")
        return labels

    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            item = json.loads(line)
            key = (item["lecture_id"], int(item.get("problem_index", 0)))
            labels[key] = item
    return labels


def replay_candidates(
    old_db_path: Path = OLD_DB_PATH,
    gritx_db_path: Path = DB_PATH,
    eval_labels_path: Path = EVAL_LABELS_PATH,
    top_k: int = TOP_K,
) -> Dict[str, Any]:
    """
    Replays retrieval for each problem discussed across lectures in old DB.
    Returns summary statistics.
    """
    if not old_db_path.exists():
        raise FileNotFoundError(f"Baseline database not found at {old_db_path}")

    # Read-only connection to old DB
    uri = old_db_path.as_uri() + "?mode=ro"
    conn = sqlite3.connect(uri, uri=True)
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT id, title, problems_discussed, topics, techniques
        FROM lectures
        ORDER BY id
        """
    )
    lectures = cursor.fetchall()
    conn.close()

    eval_labels = load_eval_labels(eval_labels_path)
    all_problems = get_all_problems(gritx_db_path)

    print("=" * 80)
    print("GritX Per-Problem Candidate Retrieval Replay")
    print("=" * 80)
    print(f"Catalog DB:     {gritx_db_path} ({len(all_problems)} problems)")
    print(f"Lecture Source: {old_db_path} ({len(lectures)} lectures)")
    print(f"Eval Labels:    {eval_labels_path}")
    print(f"Top-K:          {top_k}")
    print("=" * 80)
    print()

    total_problems = 0
    scorable_count = 0
    hits_count = 0
    uncataloged_count = 0

    for lec_id, lec_title, probs_json, topics_json, techs_json in lectures:
        try:
            problems_discussed: List[Dict[str, Any]] = json.loads(probs_json or "[]")
        except json.JSONDecodeError:
            problems_discussed = []

        try:
            topics: List[str] = json.loads(topics_json or "[]")
        except json.JSONDecodeError:
            topics = []

        try:
            techniques: List[str] = json.loads(techs_json or "[]")
        except json.JSONDecodeError:
            techniques = []

        lecture_patterns = list(set(topics + techniques))

        print(f"Lecture: {lec_id}")
        if lec_title:
            print(f"Title:   {lec_title}")
        print(f"Patterns: {', '.join(lecture_patterns) if lecture_patterns else '(none)'}")
        print("-" * 80)

        for idx, prob in enumerate(problems_discussed):
            total_problems += 1
            ref = f"p{idx}"

            # Query construction
            query = build_problem_query(prob)
            if not query.strip():
                query = " ".join(lecture_patterns)

            # Patterns: problem's own patterns if present, else lecture patterns
            p_patterns = prob.get("patterns") or lecture_patterns

            candidates = find_candidates(
                problem_desc=query,
                problem_patterns=p_patterns,
                all_problems=all_problems,
                top_k=top_k,
                db_path=gritx_db_path,
            )

            cand_ids = [c["problem_id"] for c in candidates]

            # Compare against eval label
            label = eval_labels.get((lec_id, idx))
            expected: Optional[str] = label.get("expected") if label else None
            acceptable: List[str] = label.get("acceptable", []) if label else []

            is_scorable = expected is not None
            is_hit = False
            hit_rank: Optional[int] = None

            if is_scorable:
                scorable_count += 1
                for rank, cid in enumerate(cand_ids, start=1):
                    if cid == expected or cid in acceptable:
                        is_hit = True
                        hit_rank = rank
                        hits_count += 1
                        break
            else:
                uncataloged_count += 1

            # Description snippet
            desc = prob.get("description", "").strip().replace("\n", " ")
            desc_snippet = desc[:100] + ("..." if len(desc) > 100 else "")

            # Format status tag
            if not is_scorable:
                status_str = "[UNCATALOGED / NULL]"
            elif is_hit:
                status_str = f"[HIT @ rank {hit_rank}]"
            else:
                status_str = "[MISS]"

            print(f"  {ref} {status_str}: {desc_snippet}")
            print(f"     Expected: {expected or '(None - uncataloged)'}")
            if candidates:
                cand_summary = ", ".join(f"{c['problem_id']} ({c['score']:.3f})" for c in candidates)
                print(f"     Top-{len(candidates)}: {cand_summary}")
            else:
                print("     Top candidates: (none retrieved)")
            print()

        print()

    # Summary
    recall_at_k = (hits_count / scorable_count * 100) if scorable_count > 0 else 0.0

    print("=" * 80)
    print("REPLAY SUMMARY")
    print("=" * 80)
    print(f"Total problems evaluated:  {total_problems}")
    print(f"Scorable labeled problems: {scorable_count}")
    print(f"Uncataloged (null label):  {uncataloged_count}")
    print(f"Hits within top-{top_k}:         {hits_count} / {scorable_count} ({recall_at_k:.1f}%)")
    print("=" * 80)

    return {
        "total_problems": total_problems,
        "scorable_count": scorable_count,
        "uncataloged_count": uncataloged_count,
        "hits_count": hits_count,
        "recall_at_k": recall_at_k,
        "top_k": top_k,
    }


def main() -> None:
    replay_candidates()


if __name__ == "__main__":
    main()
