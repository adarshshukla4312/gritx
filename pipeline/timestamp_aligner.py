"""
GritX — High-Accuracy Timestamp Grounding & Sequential DP Aligner

Solves timestamp unreliability by:
1. Transforming raw Whisper segments into timestamp-anchored transcripts for LLM ingestion.
2. Grounding problem discussions to exact audio segments via monotonic DP (Viterbi) segmentation.
3. Snapping start/end boundaries to verbal instructor cues ("question is", "let's solve", "we are given", etc.).
4. Normalizing all timestamps to standard HH:MM:SS or MM:SS formats.
"""

import json
import logging
import math
import re
import sqlite3
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple, Union

logger = logging.getLogger(__name__)

STOPWORDS = {
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'to', 'in', 'of', 'and', 'or', 'for',
    'it', 'on', 'with', 'as', 'at', 'this', 'that', 'from', 'by', 'we', 'you', 'can',
    'if', 'be', 'let', 'say', 'so', 'do', 'what', 'how', 'when', 'where', 'why', 'will',
    'then', 'all', 'one', 'two', 'also', 'have', 'has', 'had', 'not', 'but', 'out', 'up',
    'down', 'into', 'just', 'more', 'some', 'any', 'my', 'your', 'our', 'now', 'there',
    'here', 'about', 'like', 'get', 'see', 'use', 'take', 'make', 'give', 'know', 'think',
    'right', 'okay', 'great', 'yes', 'tell', 'want', 'need', 'done', 'look', 'mean'
}

INTRO_PATTERNS = [
    r'\b(?:give you a|start with|first problem|next problem|another problem|question is|problem is|we are given|given a|given an|given list|so the question|let us talk about|problem statement|challenge to start)\b',
    r'\b(?:question one|question two|question three|question four|question five|question six)\b',
    r'\b(?:problem one|problem two|problem three|problem four|problem five|problem six)\b'
]


def parse_ts_to_seconds(ts_val: Any) -> Optional[float]:
    """Parses HH:MM:SS, MM:SS, or seconds number/float into float seconds."""
    if ts_val is None:
        return None
    if isinstance(ts_val, (int, float)):
        return max(0.0, float(ts_val))
    s = str(ts_val).strip()
    if not s:
        return None
    parts = s.split(':')
    try:
        if len(parts) == 3:
            return float(int(parts[0]) * 3600 + int(parts[1]) * 60 + float(parts[2]))
        elif len(parts) == 2:
            return float(int(parts[0]) * 60 + float(parts[1]))
        elif len(parts) == 1:
            return float(parts[0])
    except (ValueError, TypeError):
        return None
    return None


def format_seconds_to_ts(sec: Optional[Union[float, int]], force_hours: bool = False) -> str:
    """Formats seconds into HH:MM:SS or MM:SS."""
    if sec is None:
        return ''
    sec_int = max(0, int(round(float(sec))))
    h = sec_int // 3600
    m = (sec_int % 3600) // 60
    s = sec_int % 60
    if h > 0 or force_hours:
        return f"{h:02d}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"


def format_timestamp_str(ts_str: Any, force_hours: bool = False) -> str:
    """Normalizes any timestamp string (including '70:00' -> '01:10:00')."""
    sec = parse_ts_to_seconds(ts_str)
    if sec is None:
        return str(ts_str or '')
    return format_seconds_to_ts(sec, force_hours=force_hours)


def clean_tokens(text: str) -> List[str]:
    """Tokenizes text and eliminates stopwords for TF-IDF."""
    if not text:
        return []
    words = re.findall(r'\b[a-z]{2,}\b', text.lower())
    return [w for w in words if w not in STOPWORDS]


def build_timestamped_transcript(segments: List[Dict[str, Any]], interval_sec: int = 30) -> str:
    """
    Groups individual Whisper segments into cohesive text paragraphs
    prefixed with [HH:MM:SS] timestamps, providing unambiguous chronological
    milestones to the LLM.
    """
    if not segments:
        return ""

    total_duration = segments[-1].get("end", 0.0) if segments else 0.0
    force_hours = total_duration >= 3600.0

    lines = []
    current_block: List[str] = []
    current_start: Optional[float] = None

    for s in segments:
        txt = s.get("text", "").strip()
        if not txt:
            continue
        start = float(s.get("start", 0.0))

        if current_start is not None and (start - current_start >= interval_sec):
            ts_str = format_seconds_to_ts(current_start, force_hours=force_hours)
            lines.append(f"[{ts_str}] " + " ".join(current_block))
            current_block = []
            current_start = start

        if current_start is None:
            current_start = start

        current_block.append(txt)

    if current_block and current_start is not None:
        ts_str = format_seconds_to_ts(current_start, force_hours=force_hours)
        lines.append(f"[{ts_str}] " + " ".join(current_block))

    return "\n".join(lines)


def align_problem_timestamps(
    problems: List[Dict[str, Any]],
    segments: List[Dict[str, Any]],
    total_duration: float = 0.0
) -> List[Dict[str, Any]]:
    """
    Monotonic DP (Viterbi) Sequence Segmentation:
    Aligns each problem in `problems` to its true, chronological start & end times
    derived from Whisper transcript segments.
    """
    if not problems or not segments:
        return problems

    num_segs = len(segments)
    K = len(problems)
    if total_duration <= 0:
        total_duration = float(segments[-1].get("end", 0.0)) if segments else 0.0
    force_hours = total_duration >= 3600.0

    # Build query token profiles for each problem
    prob_queries = []
    for p in problems:
        parts = [p.get("description", ""), p.get("core_trick", ""), p.get("approach", "")]
        for a in p.get("approaches", []):
            if isinstance(a, dict):
                parts.append(a.get("name", ""))
                parts.extend(a.get("steps", []))
            elif isinstance(a, str):
                parts.append(a)
        prob_queries.append(clean_tokens(" ".join(parts)))

    seg_tokens = [clean_tokens(s.get("text", "")) for s in segments]

    # Compute term Document Frequencies across segments
    doc_freqs = Counter()
    for st in seg_tokens:
        for w in set(st):
            doc_freqs[w] += 1

    # States: 0 = Lecture Intro, 1..K = Problems, K+1 = Lecture Wrap-up
    num_states = K + 2
    win_size = 15  # Rolling ~1-2 min context window
    emission = [[0.0 for _ in range(num_states)] for _ in range(num_segs)]

    for p_idx, q_tokens in enumerate(prob_queries):
        state = p_idx + 1
        q_weights = Counter(q_tokens)
        for i in range(num_segs):
            w_start = max(0, i - win_size // 2)
            w_end = min(num_segs, i + win_size // 2 + 1)
            combined: List[str] = []
            for j in range(w_start, w_end):
                combined.extend(seg_tokens[j])
            c_counts = Counter(combined)
            score = 0.0
            for w, weight in q_weights.items():
                if w in c_counts:
                    idf = math.log((num_segs - doc_freqs.get(w, 0) + 0.5) / (doc_freqs.get(w, 0) + 0.5) + 1.0)
                    score += math.sqrt(c_counts[w]) * weight * max(0.1, idf)
            emission[i][state] = score

    # Intro state prior: favors the first ~5 minutes of class
    for i in range(num_segs):
        emission[i][0] = max(0.0, 15.0 - (i / 10.0))
        emission[i][num_states - 1] = max(0.0, (i - (num_segs - 40)) / 5.0)

    # Monotonic Dynamic Programming (Viterbi)
    dp = [[-1e9 for _ in range(num_states)] for _ in range(num_segs)]
    parent = [[-1 for _ in range(num_states)] for _ in range(num_segs)]

    for s in range(min(2, num_states)):
        dp[0][s] = emission[0][s]

    switch_penalty = 12.0  # Prevents oscillating / premature state switches

    for i in range(1, num_segs):
        for s in range(num_states):
            stay_val = dp[i - 1][s]
            advance_val = dp[i - 1][s - 1] - switch_penalty if s > 0 else -1e9
            if stay_val >= advance_val:
                dp[i][s] = stay_val + emission[i][s]
                parent[i][s] = s
            else:
                dp[i][s] = advance_val + emission[i][s]
                parent[i][s] = s - 1

    # Backtrack optimal state sequence
    best_state = max(range(num_states), key=lambda s: dp[num_segs - 1][s])
    path = [0] * num_segs
    cur_s = best_state
    for i in range(num_segs - 1, -1, -1):
        path[i] = cur_s
        cur_s = parent[i][cur_s]

    refined_problems = []
    prev_end = 0.0

    for p_idx in range(K):
        state = p_idx + 1
        p_copy = dict(problems[p_idx])
        segs = [i for i in range(num_segs) if path[i] == state]

        if segs:
            raw_start_idx = segs[0]
            raw_end_idx = segs[-1]

            # Refinement: Search verbal intro patterns in local neighborhood [-10, +10]
            search_start = max(0, raw_start_idx - 10)
            search_end = min(num_segs, raw_start_idx + 10)
            best_intro_idx = raw_start_idx

            for s_i in range(search_start, search_end):
                txt = segments[s_i].get("text", "").lower()
                matched = False
                for pat in INTRO_PATTERNS:
                    if re.search(pat, txt):
                        best_intro_idx = s_i
                        matched = True
                        break
                if matched:
                    break

            start_sec = float(segments[best_intro_idx].get("start", 0.0))
            if start_sec < prev_end and prev_end > 0:
                start_sec = prev_end

            end_sec = float(segments[raw_end_idx].get("end", start_sec + 60.0))
            if end_sec <= start_sec:
                end_sec = start_sec + 60.0

            prev_end = end_sec
            p_copy["timestamp_range"] = [
                format_seconds_to_ts(start_sec, force_hours=force_hours),
                format_seconds_to_ts(end_sec, force_hours=force_hours)
            ]
        else:
            # Fallback if state was completely skipped
            start_sec = prev_end
            end_sec = min(total_duration, prev_end + 300.0)
            prev_end = end_sec
            p_copy["timestamp_range"] = [
                format_seconds_to_ts(start_sec, force_hours=force_hours),
                format_seconds_to_ts(end_sec, force_hours=force_hours)
            ]

        refined_problems.append(p_copy)

    return refined_problems


def align_key_moments(
    key_moments: List[Dict[str, Any]],
    aligned_problems: List[Dict[str, Any]],
    total_duration: float = 0.0
) -> List[Dict[str, Any]]:
    """Synchronizes key moments milestones to matched aligned problem timestamps."""
    if not key_moments:
        return []

    force_hours = total_duration >= 3600.0
    new_moments = []

    # Map aligned problem starts
    prob_starts = []
    for p in aligned_problems:
        ts_range = p.get("timestamp_range", [])
        if ts_range:
            prob_starts.append(parse_ts_to_seconds(ts_range[0]))

    for idx, km in enumerate(key_moments):
        km_copy = dict(km)
        desc = km.get("description", "")
        raw_ts = km.get("timestamp", "")
        
        # Check if describes a problem (e.g. "Problem 1", "Problem 2")
        m = re.search(r'problem\s*(\d+)', desc, re.IGNORECASE)
        if m:
            p_num = int(m.group(1))
            if 1 <= p_num <= len(prob_starts) and prob_starts[p_num - 1] is not None:
                km_copy["timestamp"] = format_seconds_to_ts(prob_starts[p_num - 1], force_hours=force_hours)
                new_moments.append(km_copy)
                continue

        # Check if wrap-up / summary
        if any(w in desc.lower() for w in ['wrap up', 'wrap-up', 'conclusion', 'next class']):
            last_ts = prob_starts[-1] if prob_starts else (total_duration - 300.0)
            km_copy["timestamp"] = format_seconds_to_ts(max(0.0, total_duration - 180.0), force_hours=force_hours)
            new_moments.append(km_copy)
            continue

        # Normalization
        sec = parse_ts_to_seconds(raw_ts)
        km_copy["timestamp"] = format_seconds_to_ts(sec or 0.0, force_hours=force_hours)
        new_moments.append(km_copy)

    return new_moments


def align_lecture_in_db(db_path: Union[str, Path], lecture_id: str) -> Optional[Dict[str, Any]]:
    """
    Aligns and updates a single lecture's problem timestamps, key moments,
    and lecture_problem_matches in the SQLite database.
    """
    db_path = Path(db_path)
    if not db_path.exists():
        logger.warning(f"Database {db_path} does not exist.")
        return None

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute(
        "SELECT id, title, problems_discussed, key_moments, transcript_path FROM lectures WHERE id = ?",
        (lecture_id,)
    )
    row = cursor.fetchone()
    if not row:
        conn.close()
        logger.warning(f"Lecture {lecture_id} not found in DB.")
        return None

    lid, title, probs_json, km_json, t_path_str = row
    problems = json.loads(probs_json) if probs_json else []
    key_moments = json.loads(km_json) if km_json else []

    # Find transcript JSON file
    t_path = Path(t_path_str) if t_path_str else (db_path.parent / "transcripts" / f"{lecture_id}.json")
    if not t_path.exists():
        conn.close()
        logger.warning(f"Transcript file {t_path} not found for {lecture_id}.")
        return None

    with open(t_path, "r", encoding="utf-8") as f:
        transcript_data = json.load(f)

    segments = transcript_data.get("segments", [])
    total_duration = float(transcript_data.get("duration", 0.0))
    if total_duration <= 0 and segments:
        total_duration = float(segments[-1].get("end", 0.0))

    if not segments:
        conn.close()
        logger.warning(f"No segments found in transcript for {lecture_id}.")
        return None

    # Run alignment
    aligned_problems = align_problem_timestamps(problems, segments, total_duration)
    aligned_moments = align_key_moments(key_moments, aligned_problems, total_duration)

    # Update lectures table
    cursor.execute(
        "UPDATE lectures SET problems_discussed = ?, key_moments = ? WHERE id = ?",
        (json.dumps(aligned_problems), json.dumps(aligned_moments), lecture_id)
    )

    # Update lecture_problem_matches table with aligned timestamp_start & timestamp_end
    for p in aligned_problems:
        matched_id = p.get("matched_problem_id")
        ts_range = p.get("timestamp_range", [])
        if matched_id and len(ts_range) == 2:
            cursor.execute(
                """UPDATE lecture_problem_matches 
                   SET timestamp_start = ?, timestamp_end = ? 
                   WHERE lecture_id = ? AND problem_id = ?""",
                (ts_range[0], ts_range[1], lecture_id, matched_id)
            )

    conn.commit()
    conn.close()
    logger.info(f"Successfully aligned timestamps for lecture {lecture_id}!")
    return {
        "lecture_id": lecture_id,
        "problems_count": len(aligned_problems),
        "problems": aligned_problems,
        "key_moments": aligned_moments
    }


def align_all_lectures_in_db(db_path: Union[str, Path]) -> List[str]:
    """Aligns timestamps for all lectures present in the database."""
    db_path = Path(db_path)
    if not db_path.exists():
        return []

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM lectures")
    lecture_ids = [r[0] for r in cursor.fetchall()]
    conn.close()

    aligned = []
    for lid in lecture_ids:
        res = align_lecture_in_db(db_path, lid)
        if res:
            aligned.append(lid)

    return aligned
