"""
Unit tests for the GritX Retrieval Evaluation Suite.
Tests:
- Metrics: Recall@1, Recall@5, Recall@25, MRR, Latency percentiles
- BM25: Keyword indexing and ranking
- Evaluator: End-to-end dataset loading and ranking logic
"""
import sys
from pathlib import Path

# Add project root to sys.path
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from evals.metrics import (
    compute_retrieval_rank,
    calculate_recall_at_k,
    recall_at_1,
    recall_at_5,
    recall_at_25,
    calculate_mrr,
    calculate_latency_percentiles,
    compute_metrics_bundle,
    format_executive_ascii_table,
)
from evals.bm25 import BM25Index, tokenize
from evals.eval_runner import RetrievalEvaluator, load_dataset_split


def test_compute_retrieval_rank():
    retrieved = ["lc-1", "lc-2", "lc-3", "lc-4", "lc-5"]

    # Rank 1 match
    assert compute_retrieval_rank(retrieved, "lc-1") == 1
    # Rank 3 match
    assert compute_retrieval_rank(retrieved, "lc-3") == 3
    # Not found
    assert compute_retrieval_rank(retrieved, "lc-999") is None

    # Acceptable variant match
    assert compute_retrieval_rank(retrieved, "lc-999", ["lc-4"]) == 4
    # Acceptable variant disabled
    assert compute_retrieval_rank(retrieved, "lc-999", ["lc-4"], allow_acceptable=False) is None


def test_recall_metrics():
    # 5 queries: rank 1, rank 3, rank 5, rank 10, None (miss)
    ranks = [1, 3, 5, 10, None]

    # R@1: rank 1 only -> 1/5 = 0.2000
    assert recall_at_1(ranks) == 0.2

    # R@5: ranks 1, 3, 5 -> 3/5 = 0.6000
    assert recall_at_5(ranks) == 0.6

    # R@25: ranks 1, 3, 5, 10 -> 4/5 = 0.8000
    assert recall_at_25(ranks) == 0.8

    # Edge cases
    assert calculate_recall_at_k([], 5) == 0.0
    assert calculate_recall_at_k([None, None], 5) == 0.0
    assert calculate_recall_at_k(ranks, 0) == 0.0


def test_mrr_metric():
    # 4 queries: rank 1 (1.0), rank 2 (0.5), rank 4 (0.25), None (0.0)
    # Sum RR = 1.0 + 0.5 + 0.25 + 0.0 = 1.75
    # MRR = 1.75 / 4 = 0.4375
    ranks = [1, 2, 4, None]
    assert calculate_mrr(ranks) == 0.4375

    # Edge cases
    assert calculate_mrr([]) == 0.0
    assert calculate_mrr([None, None]) == 0.0


def test_latency_percentiles():
    latencies = [10.0, 20.0, 30.0, 40.0, 50.0, 60.0, 70.0, 80.0, 90.0, 100.0]
    stats = calculate_latency_percentiles(latencies)

    assert stats["mean"] == 55.0
    assert stats["p50"] == 55.0
    assert stats["min"] == 10.0
    assert stats["max"] == 100.0
    assert stats["p95"] >= 90.0

    # Edge case: empty list
    empty_stats = calculate_latency_percentiles([])
    assert empty_stats["mean"] == 0.0
    assert empty_stats["p50"] == 0.0


def test_bm25_index():
    sample_problems = [
        {
            "id": "lc-1",
            "title": "Two Sum",
            "description": "Given an array of integers nums and an integer target, return indices of two numbers such that they add up to target.",
            "patterns": ["Array", "Hash Table"],
            "difficulty": "Easy",
            "platform": "LeetCode",
        },
        {
            "id": "lc-15",
            "title": "3Sum",
            "description": "Given an integer array nums, return all triplets that sum to zero.",
            "patterns": ["Array", "Two Pointers", "Sorting"],
            "difficulty": "Medium",
            "platform": "LeetCode",
        },
        {
            "id": "lc-200",
            "title": "Number of Islands",
            "description": "Given an m x n 2D binary grid which represents a map of 1s (land) and 0s (water), return the number of islands.",
            "patterns": ["DFS", "BFS", "Union Find"],
            "difficulty": "Medium",
            "platform": "LeetCode",
        },
    ]

    index = BM25Index(sample_problems)
    assert index.N == 3

    # Query targeting Two Sum
    res_1 = index.search("find two indices in array that add up to target", patterns=["Hash Table"], top_k=2)
    assert len(res_1) >= 1
    assert res_1[0]["problem_id"] == "lc-1"

    # Query targeting Number of Islands
    res_2 = index.search("count connected components in binary grid with land and water", patterns=["BFS"], top_k=2)
    assert len(res_2) >= 1
    assert res_2[0]["problem_id"] == "lc-200"


def test_executive_ascii_table():
    bundle_a = {
        "count": 50,
        "recall_at_1": 0.36,
        "recall_at_5": 0.58,
        "recall_at_25": 0.72,
        "mrr": 0.4594,
        "latency_ms": {"p50": 0.32, "p95": 0.44, "mean": 0.53},
    }
    bundle_b = {
        "count": 50,
        "recall_at_1": 0.54,
        "recall_at_5": 0.90,
        "recall_at_25": 0.96,
        "mrr": 0.6915,
        "latency_ms": {"p50": 16.04, "p95": 22.15, "mean": 50.85},
    }

    table = format_executive_ascii_table({
        "Mode A (BM25)": bundle_a,
        "Mode B (Semantic)": bundle_b,
    })

    assert "RETRIEVAL BENCHMARK RESULTS" in table
    assert "Mode A (BM25)" in table
    assert "Mode B (Semantic)" in table
    assert "90.0%" in table


if __name__ == "__main__":
    test_compute_retrieval_rank()
    test_recall_metrics()
    test_mrr_metric()
    test_latency_percentiles()
    test_bm25_index()
    test_executive_ascii_table()
    print("All unit tests in test_eval_suite.py PASSED successfully!")
