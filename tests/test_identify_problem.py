"""
tests/test_identify_problem.py

Unit tests covering Section 5 improvements:
1. build_problem_query(problem: dict) -> str
2. build_candidate_blocks(problems_discussed, all_problems, lecture_patterns, top_k=8)
3. parse_matches(matches, problems_discussed, candidates_by_ref)
4. clear_lecture_matches(db_path, lecture_id) (stale match cleanup)
"""

from unittest.mock import patch

from db.schema import get_connection, init_db
from pipeline.identify_problem import build_candidate_blocks, parse_matches
from pipeline.match_db import (
    build_problem_query,
    clear_lecture_matches,
    store_candidates,
)


# ─── 1. build_problem_query tests ─────────────────────────────────────────────


def test_build_problem_query_full():
    """Verifies query contains description, approach, and approach names & steps."""
    problem = {
        "description": "Find the missing number from 1 to n.",
        "approach": "Use sum formula to find the missing element in O(1) space.",
        "approaches": [
            {
                "name": "Approach #1 (Sorting)",
                "steps": [
                    "sort array in ascending order",
                    "check for index mismatch",
                ],
            },
            {
                "name": "Approach #2 (Sum Formula)",
                "steps": [
                    "declare expectedSum = n * (n + 1) / 2",
                    "return expectedSum - actualSum",
                ],
            },
        ],
    }

    query = build_problem_query(problem)

    assert "Find the missing number from 1 to n." in query
    assert "Use sum formula to find the missing element in O(1) space." in query
    assert "Approach #1 (Sorting)" in query
    assert "sort array in ascending order" in query
    assert "check for index mismatch" in query
    assert "Approach #2 (Sum Formula)" in query
    assert "declare expectedSum = n * (n + 1) / 2" in query
    assert "return expectedSum - actualSum" in query
    assert query.startswith("Find the missing number")


def test_build_problem_query_graceful_handling():
    """Tests handling of missing, empty, None, and malformed fields."""
    # Empty dict
    assert build_problem_query({}) == ""

    # None or non-dict input
    assert build_problem_query(None) == ""  # type: ignore
    assert build_problem_query("not a dict") == ""  # type: ignore

    # Explicit None values in keys
    prob_none = {
        "description": None,
        "approach": None,
        "approaches": None,
    }
    assert build_problem_query(prob_none) == ""

    # Only description present
    assert build_problem_query({"description": "Only desc"}) == "Only desc"

    # Only approach present
    assert build_problem_query({"approach": "Only approach"}) == "Only approach"

    # Approaches list with malformed / non-dict entries
    prob_malformed = {
        "description": "Problem desc",
        "approaches": [
            "invalid entry",
            None,
            {"name": "Valid approach", "steps": ["step 1", None, "step 2"]},
            {"name": None, "steps": None},
        ],
    }
    q = build_problem_query(prob_malformed)
    assert q == "Problem desc Valid approach step 1 step 2"


# ─── 2. build_candidate_blocks tests ──────────────────────────────────────────


def test_build_candidate_blocks_formatting():
    """
    Verifies candidate blocks formatting (e.g. 'Problem p0: ...', indented candidate items)
    and assignment of stable refs p0, p1, ...
    """
    problems = [
        {
            "description": "Given an array, find the missing number.",
            "approach": "Use sum formula.",
            "patterns": ["Array", "Math"],
        },
        {
            "description": "Find the longest chain of consecutive numbers in an array.",
            "approach": "Use HashSet.",
        },
    ]

    mock_candidates_p0 = [
        {
            "problem_id": "lc-268",
            "title": "Missing Number",
            "platform": "LeetCode",
            "difficulty": "Easy",
            "patterns": ["Array", "Math", "Bit Manipulation"],
            "score": 0.85,
        },
        {
            "problem_id": "lc-448",
            "title": "Find All Numbers Disappeared in an Array",
            "platform": "LeetCode",
            "difficulty": "Easy",
            "patterns": ["Array", "Hash Table"],
            "score": 0.76,
        },
    ]

    mock_candidates_p1 = [
        {
            "problem_id": "lc-128",
            "title": "Longest Consecutive Sequence",
            "platform": "LeetCode",
            "difficulty": "Medium",
            "patterns": ["Array", "Hash Table"],
            "score": 0.82,
        }
    ]

    def mock_find(query, patterns, all_problems, top_k=8, **kwargs):
        if "missing number" in query.lower():
            return mock_candidates_p0
        return mock_candidates_p1

    with patch("pipeline.identify_problem.find_candidates", side_effect=mock_find):
        cands_str, candidates_by_ref = build_candidate_blocks(
            problems_discussed=problems,
            all_problems=[],
            lecture_patterns=["Arrays", "Hashing"],
            top_k=8,
        )

    # Verify stable ref assigned on problem dicts
    assert problems[0].get("ref") == "p0"
    assert problems[1].get("ref") == "p1"

    # Verify candidates_by_ref mapping
    assert "p0" in candidates_by_ref
    assert "p1" in candidates_by_ref
    assert candidates_by_ref["p0"] == mock_candidates_p0
    assert candidates_by_ref["p1"] == mock_candidates_p1

    # Verify block formatting structure
    assert "Problem p0: Given an array, find the missing number." in cands_str
    assert "  1. [LeetCode] lc-268 — Missing Number (Easy) | Patterns: Array, Math, Bit Manipulation" in cands_str
    assert "  2. [LeetCode] lc-448 — Find All Numbers Disappeared in an Array (Easy)" in cands_str
    assert "Problem p1: Find the longest chain of consecutive numbers in an array." in cands_str
    assert "  1. [LeetCode] lc-128 — Longest Consecutive Sequence (Medium)" in cands_str


def test_build_candidate_blocks_empty_query_fallback():
    """Verifies that problems with empty query fall back to lecture patterns."""
    problems = [{"description": ""}]
    captured_queries = []

    def mock_find(query, patterns, all_problems, top_k=8, **kwargs):
        captured_queries.append(query)
        return []

    with patch("pipeline.identify_problem.find_candidates", side_effect=mock_find):
        build_candidate_blocks(
            problems_discussed=problems,
            all_problems=[],
            lecture_patterns=["TopicA", "TopicB"],
            top_k=8,
        )

    assert len(captured_queries) == 1
    assert "TopicA" in captured_queries[0]
    assert "TopicB" in captured_queries[0]


# ─── 3. parse_matches tests ───────────────────────────────────────────────────


def test_parse_matches_out_of_order():
    """
    Verifies that when matches arrive in a different order (e.g. p1 before p0),
    each match still attaches to the correct problem dict in problems_discussed.
    """
    problems = [
        {"ref": "p0", "description": "Problem 0 description"},
        {"ref": "p1", "description": "Problem 1 description"},
    ]

    candidates_by_ref = {
        "p0": [{"problem_id": "lc-100", "title": "Same Tree"}],
        "p1": [{"problem_id": "lc-200", "title": "Number of Islands"}],
    }

    # Matches delivered with p1 first, then p0
    matches = [
        {
            "problem_ref": "p1",
            "best_match": "lc-200",
            "confidence": 0.95,
            "reasoning": "Matches islands graph problem",
        },
        {
            "problem_ref": "p0",
            "best_match": "lc-100",
            "confidence": 0.90,
            "reasoning": "Matches tree equality",
        },
    ]

    validated = parse_matches(matches, problems, candidates_by_ref)

    assert len(validated) == 2
    # Check that problem 0 received lc-100 and problem 1 received lc-200
    assert problems[0]["matched_problem_id"] == "lc-100"
    assert problems[1]["matched_problem_id"] == "lc-200"


def test_parse_matches_missing_or_unknown_ref():
    """
    Verifies that matches with missing or unknown problem_ref are skipped
    and never fall back to list index.
    """
    problems = [
        {"ref": "p0", "description": "Problem 0 description", "matched_problem_id": None},
        {"ref": "p1", "description": "Problem 1 description", "matched_problem_id": None},
    ]

    candidates_by_ref = {
        "p0": [{"problem_id": "lc-100"}],
        "p1": [{"problem_id": "lc-200"}],
    }

    # Match 0 is missing problem_ref (e.g. LLM dropped it)
    # Match 1 has unknown problem_ref "p99"
    matches = [
        {
            # Missing problem_ref
            "best_match": "lc-100",
            "reasoning": "No ref given",
        },
        {
            "problem_ref": "p99",  # Nonexistent ref
            "best_match": "lc-200",
            "reasoning": "Unknown ref",
        },
    ]

    validated = parse_matches(matches, problems, candidates_by_ref)

    # Both matches must be skipped
    assert validated == []
    # Neither problem should have been modified or assigned via position
    assert problems[0]["matched_problem_id"] is None
    assert problems[1]["matched_problem_id"] is None


def test_parse_matches_best_match_not_in_candidate_list():
    """
    Verifies that if best_match is not in that problem's candidate list,
    it is treated as None/null, a warning is logged, and the reasoning is preserved.
    """
    problems = [
        {"ref": "p0", "description": "Problem 0 description"},
    ]

    candidates_by_ref = {
        "p0": [
            {"problem_id": "lc-268", "title": "Missing Number"},
            {"problem_id": "lc-448", "title": "Find Disappeared"},
        ]
    }

    # LLM hallucinates an arbitrary problem not in candidate list
    matches = [
        {
            "problem_ref": "p0",
            "best_match": "lc-999-hallucinated",
            "reasoning": "Hallucinated choice",
        }
    ]

    validated = parse_matches(matches, problems, candidates_by_ref)

    assert len(validated) == 1
    # best_match must be coerced to None
    assert validated[0]["best_match"] is None
    # Reasoning must be preserved
    assert validated[0]["reasoning"] == "Hallucinated choice"
    # Problem dict must have matched_problem_id as None
    assert problems[0]["matched_problem_id"] is None


# ─── 4. Stale matches cleanup test ────────────────────────────────────────────


def test_clear_lecture_matches_stale_cleanup(tmp_path):
    """
    Verifies that clear_lecture_matches removes existing matches for a lecture,
    ensuring only new run matches persist in lecture_problem_matches.
    """
    db_file = tmp_path / "test_cleanup.db"
    init_db(db_file)

    lec_id = "test-lec-47"
    other_lec_id = "test-lec-48"

    # Insert parent rows into lectures and problems to satisfy foreign key constraints
    conn = get_connection(db_file)
    conn.execute("INSERT INTO lectures (id, title) VALUES (?, ?)", (lec_id, "Lecture 47"))
    conn.execute("INSERT INTO lectures (id, title) VALUES (?, ?)", (other_lec_id, "Lecture 48"))
    for pid in ["lc-old-1", "lc-old-2", "lc-other-1", "lc-new-1"]:
        conn.execute("INSERT INTO problems (id, title) VALUES (?, ?)", (pid, f"Title {pid}"))
    conn.commit()
    conn.close()

    # Pre-populate old matches for test-lec-47
    old_cands = [
        {"problem_id": "lc-old-1", "score": 0.80, "reasoning": "Old match 1"},
        {"problem_id": "lc-old-2", "score": 0.75, "reasoning": "Old match 2"},
    ]
    store_candidates(lec_id, "Old problem desc", old_cands, db_file)

    # Also populate a match for a different lecture
    other_cands = [
        {"problem_id": "lc-other-1", "score": 0.90, "reasoning": "Other lecture match"}
    ]
    store_candidates(other_lec_id, "Other desc", other_cands, db_file)

    # Verify old matches exist
    conn = get_connection(db_file)
    rows_before = conn.execute(
        "SELECT problem_id FROM lecture_problem_matches WHERE lecture_id = ? ORDER BY problem_id",
        (lec_id,),
    ).fetchall()
    assert [r["problem_id"] for r in rows_before] == ["lc-old-1", "lc-old-2"]

    rows_other_before = conn.execute(
        "SELECT problem_id FROM lecture_problem_matches WHERE lecture_id = ?",
        (other_lec_id,),
    ).fetchall()
    assert len(rows_other_before) == 1
    conn.close()

    # Clear stale matches for test-lec-47
    clear_lecture_matches(db_file, lec_id)

    # Store new matches for test-lec-47
    new_cands = [
        {"problem_id": "lc-new-1", "score": 0.95, "reasoning": "New run match"}
    ]
    store_candidates(lec_id, "New problem desc", new_cands, db_file)

    # Verify that only the new match exists for test-lec-47
    conn = get_connection(db_file)
    rows_after = conn.execute(
        "SELECT problem_id, match_reasoning FROM lecture_problem_matches WHERE lecture_id = ?",
        (lec_id,),
    ).fetchall()
    assert len(rows_after) == 1
    assert rows_after[0]["problem_id"] == "lc-new-1"
    assert rows_after[0]["match_reasoning"] == "New run match"

    # Verify that other_lec_id was unaffected
    rows_other_after = conn.execute(
        "SELECT problem_id FROM lecture_problem_matches WHERE lecture_id = ?",
        (other_lec_id,),
    ).fetchall()
    assert len(rows_other_after) == 1
    assert rows_other_after[0]["problem_id"] == "lc-other-1"
    conn.close()


# ─── 5. Review fixes ──────────────────────────────────────────────────────────

def test_candidate_search_does_not_borrow_lecture_tags():
    """Lecture-wide tags mix in other problems' topics, so a problem without tags searches untagged."""
    captured = []

    def mock_find(query, patterns, all_problems, top_k=8, **kwargs):
        captured.append(patterns)
        return []

    with patch("pipeline.identify_problem.find_candidates", side_effect=mock_find):
        build_candidate_blocks(
            problems_discussed=[{"description": "a"}, {"description": "b", "patterns": ["Bits"]}],
            all_problems=[],
            lecture_patterns=["Matrix", "Intervals"],
        )
    assert captured == [[], ["Bits"]]


def test_problems_for_prompt_strips_previous_answers_and_code():
    from pipeline.identify_problem import problems_for_prompt

    stored = [{
        "description": "d", "matched_problem_id": "lc-1",
        "approaches": [{"name": "n", "steps": ["s"], "codes": {"java": "x"}, "code": "y"}],
    }]
    cleaned = problems_for_prompt(stored)
    assert "matched_problem_id" not in cleaned[0]
    assert cleaned[0]["approaches"] == [{"name": "n", "steps": ["s"]}]
    # The stored record itself is untouched.
    assert stored[0]["matched_problem_id"] == "lc-1" and "codes" in stored[0]["approaches"][0]


def test_failed_llm_call_keeps_existing_matches(tmp_path):
    import pytest
    import pipeline.identify_problem as ip
    from db.schema import upsert_lecture

    db_file = tmp_path / "fail.db"
    init_db(db_file)
    upsert_lecture(db_file, {
        "id": "lec", "title": "t", "filename": "", "video_path": "", "transcript_path": "",
        "topics": [], "techniques": [], "difficulty": "", "key_moments": [],
        "problems_discussed": [{"description": "d"}], "concept_ladder": [], "mcqs": [],
        "pipeline_hash": "", "status": "extracted", "processed_at": None,
    })
    conn = get_connection(db_file)
    conn.execute("INSERT INTO problems (id, title) VALUES ('lc-good', 'Good')")
    conn.commit()
    conn.close()
    store_candidates("lec", "d", [{"problem_id": "lc-good", "score": 0.9}], db_file)

    with patch.object(ip, "DB_PATH", db_file), \
         patch.object(ip, "unified_concept_analysis", side_effect=RuntimeError("LLM down")):
        with pytest.raises(RuntimeError):
            ip.process_identification("lec")

    conn = get_connection(db_file)
    rows = conn.execute("SELECT problem_id FROM lecture_problem_matches WHERE lecture_id = 'lec'").fetchall()
    conn.close()
    assert [r["problem_id"] for r in rows] == ["lc-good"]


def test_catalog_sync_updates_and_removes_entries(tmp_path):
    import json
    from db.schema import load_problems_from_json

    db_file = tmp_path / "sync.db"
    init_db(db_file)

    def write(problems):
        path = tmp_path / "problems.json"
        path.write_text(json.dumps(problems), encoding="utf-8")
        return path

    base = [{"id": "lc-1", "title": "A", "description": "old"}, {"id": "lc-2", "title": "B"}]
    assert load_problems_from_json(db_file, write(base)) == 2
    conn = get_connection(db_file)
    conn.execute("UPDATE problems SET embedding = x'00' WHERE id = 'lc-1'")
    conn.execute("INSERT INTO problems (id, title) VALUES ('auto-x', 'LLM-added')")
    conn.commit()
    conn.close()

    assert load_problems_from_json(db_file, write([{"id": "lc-1", "title": "A", "description": "new"}])) == 0
    conn = get_connection(db_file)
    rows = {r["id"]: r for r in conn.execute("SELECT id, description, embedding FROM problems").fetchall()}
    conn.close()
    assert set(rows) == {"lc-1", "auto-x"}          # lc-2 removed, auto-* kept
    assert rows["lc-1"]["description"] == "new"
    assert rows["lc-1"]["embedding"] is None          # recomputed from the new text
