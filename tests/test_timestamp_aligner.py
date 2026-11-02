"""
Tests for Timestamp Grounding and Monotonic DP Alignment Engine
"""
import json
import sqlite3
import sys
from pathlib import Path

import pytest

# Add project root to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from pipeline.timestamp_aligner import (
    parse_ts_to_seconds,
    format_seconds_to_ts,
    format_timestamp_str,
    build_timestamped_transcript,
    align_problem_timestamps,
    align_key_moments,
    align_lecture_in_db,
    align_all_lectures_in_db
)
from config import DB_PATH, TRANSCRIPTS_DIR


def test_parse_ts_to_seconds():
    assert parse_ts_to_seconds("04:00") == 240.0
    assert parse_ts_to_seconds("70:00") == 4200.0
    assert parse_ts_to_seconds("01:43:20") == 6200.0
    assert parse_ts_to_seconds(125.5) == 125.5
    assert parse_ts_to_seconds("125") == 125.0
    assert parse_ts_to_seconds(None) is None
    assert parse_ts_to_seconds("") is None
    assert parse_ts_to_seconds("invalid") is None


def test_format_seconds_to_ts():
    assert format_seconds_to_ts(240) == "04:00"
    assert format_seconds_to_ts(240, force_hours=True) == "00:04:00"
    assert format_seconds_to_ts(4200) == "01:10:00"
    assert format_seconds_to_ts(6200) == "01:43:20"
    assert format_seconds_to_ts(None) == ""


def test_format_timestamp_str():
    # Fixes legacy hallucinated MM:SS over 60 mins
    assert format_timestamp_str("70:00") == "01:10:00"
    assert format_timestamp_str("90:00") == "01:30:00"
    assert format_timestamp_str("04:00") == "04:00"
    assert format_timestamp_str("01:43:20") == "01:43:20"


def test_build_timestamped_transcript():
    sample_segments = [
        {"start": 0.0, "end": 2.0, "text": "Hello world."},
        {"start": 5.0, "end": 8.0, "text": "Welcome to class."},
        {"start": 35.0, "end": 40.0, "text": "Now let us begin problem one."}
    ]
    formatted = build_timestamped_transcript(sample_segments, interval_sec=30)
    assert "[00:00]" in formatted or "[00:00:00]" in formatted
    assert "[00:35]" in formatted or "[00:00:35]" in formatted
    assert "Hello world." in formatted
    assert "problem one." in formatted


@pytest.mark.integration
def test_real_lecture_monotonic_alignment():
    transcript_path = TRANSCRIPTS_DIR / "47-advanced-dsa-arrays-3.json"
    if not transcript_path.exists():
        print("Transcript file not found, skipping")
        return

    with open(transcript_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT problems_discussed FROM lectures WHERE id = '47-advanced-dsa-arrays-3'")
    row = cursor.fetchone()
    conn.close()

    if not row:
        print("Lecture not in DB, skipping")
        return

    problems = json.loads(row[0])
    aligned = align_problem_timestamps(problems, data["segments"], data.get("duration", 0))

    assert len(aligned) == len(problems)

    # Validate monotonicity and realism
    prev_end_sec = 0.0
    for idx, p in enumerate(aligned):
        ts = p["timestamp_range"]
        assert len(ts) == 2
        st_sec = parse_ts_to_seconds(ts[0])
        en_sec = parse_ts_to_seconds(ts[1])
        assert st_sec is not None and en_sec is not None
        assert st_sec < en_sec, f"Problem {idx+1} start ({st_sec}) must be before end ({en_sec})"
        assert st_sec >= prev_end_sec - 1.0, f"Problem {idx+1} violated chronological sequence"
        prev_end_sec = en_sec

    # Specifically check Problem 5 (Merge Intervals)
    # Ground truth: starts around ~01:43:00, NOT the hallucinated 55:00
    p5_start = parse_ts_to_seconds(aligned[4]["timestamp_range"][0])
    assert p5_start >= 3600.0, f"Problem 5 should start after 1 hour (was {p5_start}s)"


@pytest.mark.integration
def test_db_alignment_execution():
    aligned_ids = align_all_lectures_in_db(DB_PATH)
    assert len(aligned_ids) > 0

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT lecture_id, problem_id, timestamp_start, timestamp_end FROM lecture_problem_matches")
    rows = cursor.fetchall()
    conn.close()

    # Matches must now have non-empty timestamps
    valid_matches = [r for r in rows if r[2] and r[3]]
    assert len(valid_matches) > 0, "Matched problems in DB must have populated timestamps"


if __name__ == "__main__":
    print("Running timestamp aligner test suite...")
    test_parse_ts_to_seconds()
    print("[OK] test_parse_ts_to_seconds passed")
    test_format_seconds_to_ts()
    print("[OK] test_format_seconds_to_ts passed")
    test_format_timestamp_str()
    print("[OK] test_format_timestamp_str passed")
    test_build_timestamped_transcript()
    print("[OK] test_build_timestamped_transcript passed")
    test_real_lecture_monotonic_alignment()
    print("[OK] test_real_lecture_monotonic_alignment passed")
    test_db_alignment_execution()
    print("[OK] test_db_alignment_execution passed")
    print("\n[PASS] ALL TIMESTAMP ALIGNER TESTS PASSED!")

