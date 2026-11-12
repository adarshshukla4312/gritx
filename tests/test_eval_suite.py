"""
Tests for the retrieval eval suite: metrics, BM25, the runner's scoring logic,
and integrity checks on the frozen label files. None of these need model downloads.
"""
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from evals.bm25 import BM25Index
from evals.eval_runner import (
    BASELINE_IDS,
    SPLIT_FILES,
    evaluate,
    group_by_lecture,
    lecture_query,
    load_catalog,
    load_split,
)
from evals.metrics import (
    bootstrap_ci,
    calculate_latency_percentiles,
    calculate_mrr,
    compute_metrics_bundle,
    compute_retrieval_rank,
    format_results_table,
    recall_at_1,
    recall_at_5,
    recall_at_25,
)


# ─── Metrics ─────────────────────────────────────────────────────────────────

def test_rank_is_strict_by_default():
    retrieved = ["lc-1", "lc-2", "lc-3", "lc-4", "lc-5"]
    assert compute_retrieval_rank(retrieved, "lc-1") == 1
    assert compute_retrieval_rank(retrieved, "lc-3") == 3
    assert compute_retrieval_rank(retrieved, "lc-999") is None
    # An acceptable ID only counts when lenient scoring is asked for.
    assert compute_retrieval_rank(retrieved, "lc-999", ["lc-4"]) is None
    assert compute_retrieval_rank(retrieved, "lc-999", ["lc-4"], allow_acceptable=True) == 4


def test_recall_and_mrr():
    ranks = [1, 3, 5, 10, None]
    assert recall_at_1(ranks) == 0.2
    assert recall_at_5(ranks) == 0.6
    assert recall_at_25(ranks) == 0.8
    assert calculate_mrr(ranks) == round((1 + 1 / 3 + 1 / 5 + 1 / 10) / 5, 4)
    assert recall_at_5([]) == 0.0 and calculate_mrr([]) == 0.0


def test_bootstrap_ci_is_seeded_and_brackets_the_estimate():
    ranks = [1, None, 2, 7, 1, None, 3, 1, 30, 4]
    lo, hi = bootstrap_ci(ranks, recall_at_5)
    assert bootstrap_ci(ranks, recall_at_5) == [lo, hi]
    assert 0.0 <= lo <= recall_at_5(ranks) <= hi <= 1.0
    assert bootstrap_ci([1, 1, 1], recall_at_5) == [1.0, 1.0]


def test_bundle_reports_counts_and_latency():
    bundle = compute_metrics_bundle([1, 6, None, 2], [10.0, 20.0, 30.0, 40.0])
    assert (bundle["count"], bundle["hits_at_1"], bundle["hits_at_5"], bundle["hits_at_25"]) == (4, 1, 2, 3)
    assert bundle["latency_ms"]["p50"] == 25.0
    assert calculate_latency_percentiles([])["p95"] == 0.0


def test_results_table_shows_counts():
    table = format_results_table({"real | per-problem | bm25": compute_metrics_bundle([1, 2, None], [1.0, 2.0, 3.0])})
    assert "real | per-problem | bm25" in table
    assert "2/3 67%" in table


# ─── BM25 ────────────────────────────────────────────────────────────────────

SAMPLE_PROBLEMS = [
    {"id": "lc-1", "title": "Two Sum", "patterns": ["Array", "Hash Table"],
     "description": "Return indices of two numbers in the array that add up to target."},
    {"id": "lc-15", "title": "3Sum", "patterns": ["Array", "Two Pointers"],
     "description": "Return all triplets in the array that sum to zero."},
    {"id": "lc-200", "title": "Number of Islands", "patterns": ["DFS", "BFS"],
     "description": "Count the islands in a 2D grid of land and water cells."},
]


def test_bm25_ranks_the_matching_problem_first():
    index = BM25Index(SAMPLE_PROBLEMS)
    assert index.N == 3
    assert index.search("two indices that add up to target", patterns=["Hash Table"])[0]["problem_id"] == "lc-1"
    assert index.search("count connected land in a grid of water", patterns=["BFS"])[0]["problem_id"] == "lc-200"


# ─── Runner logic (with a stub retriever, no models) ─────────────────────────

class StubRetrievers:
    """Returns a fixed ranking per query text."""

    def __init__(self, results):
        self.results = results

    def search(self, mode, query, patterns, top_k):
        return self.results.get(query, [])[:top_k]


def test_evaluate_excludes_problems_missing_from_the_catalog():
    records = [
        {"id": "a", "query": "q-a", "patterns": [], "expected": "lc-1", "acceptable": []},
        {"id": "b", "query": "q-b", "patterns": [], "expected": "lc-2", "acceptable": []},
        {"id": "c", "query": "q-c", "patterns": [], "expected": None, "acceptable": []},
        {"id": "d", "query": "q-d", "patterns": [], "expected": "lc-404", "acceptable": []},
    ]
    stub = StubRetrievers({"q-a": ["lc-1"], "q-b": ["lc-9", "lc-2"]})
    res = evaluate(stub, records, "bm25", catalog_ids={"lc-1", "lc-2", "lc-9"}, reps=2)
    assert res["metrics"]["coverage"] == {"scored": 2, "total": 4}
    assert [q["rank"] for q in res["queries"]] == [1, 2]


def test_lecture_mode_shares_one_ranking_per_lecture():
    records = [
        {"id": "L1/p1", "lecture_id": "L1", "problem_index": 1, "query": "second", "patterns": ["B"], "expected": "lc-2", "acceptable": []},
        {"id": "L1/p0", "lecture_id": "L1", "problem_index": 0, "query": "first", "patterns": ["A"], "expected": "lc-1", "acceptable": []},
    ]
    groups = group_by_lecture(records)
    assert [r["id"] for r in groups["L1"]] == ["L1/p0", "L1/p1"]
    combined = lecture_query(groups["L1"])
    assert combined == {"query": "first second", "patterns": ["A", "B"]}

    stub = StubRetrievers({"first second": ["lc-2", "lc-1"]})
    res = evaluate(stub, records, "bm25", catalog_ids={"lc-1", "lc-2"}, query_mode="lecture", reps=1)
    assert {q["id"]: q["rank"] for q in res["queries"]} == {"L1/p0": 2, "L1/p1": 1}


# ─── Frozen data integrity ───────────────────────────────────────────────────

def test_baseline_catalog_is_a_subset_of_the_full_catalog():
    full_ids = {p["id"] for p in load_catalog("full")}
    baseline_ids = {p["id"] for p in load_catalog("baseline")}
    listed = [line for line in BASELINE_IDS.read_text(encoding="utf-8").splitlines() if line and not line.startswith("#")]
    assert len(baseline_ids) == len(listed) == 624
    assert baseline_ids < full_ids


def test_label_files_are_well_formed():
    full_ids = {p["id"] for p in load_catalog("full")}
    for split, path in SPLIT_FILES.items():
        for rec in load_split(path):
            assert rec["split"] == split
            assert rec["query"].strip()
            assert rec["expected"] is None or rec["expected"] in full_ids, rec["id"]
            # `acceptable` is reserved for the same problem on another platform.
            assert all(a in full_ids and a != rec["expected"] for a in rec["acceptable"]), rec["id"]


def test_real_split_has_one_row_per_extracted_problem():
    keys = [(rec["lecture_id"], rec["problem_index"]) for rec in load_split(SPLIT_FILES["real"])]
    assert all(isinstance(idx, int) for _, idx in keys)
    assert len(keys) == len(set(keys))


def test_synthetic_answers_exist_in_the_baseline_catalog():
    baseline_ids = {p["id"] for p in load_catalog("baseline")}
    assert all(rec["expected"] in baseline_ids for rec in load_split(SPLIT_FILES["synthetic"]))


def test_real_v2_only_changes_tags_from_frozen_v1():
    v1 = {r["id"]: r for r in load_split(SPLIT_FILES["real"].with_name("real.jsonl"))}
    v2 = {r["id"]: r for r in load_split(SPLIT_FILES["real"])}
    assert v1.keys() == v2.keys()
    for rid, new in v2.items():
        old = v1[rid]
        assert (new["query"], new["expected"], new["acceptable"]) == (old["query"], old["expected"], old["acceptable"])
        assert new["patterns"] == []  # the pipeline extracts no per-problem tags
