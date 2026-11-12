"""
GritX Evaluation Suite — Information Retrieval & Latency Metrics.

Provides standard IR benchmarking metrics:
- Recall@1, Recall@5, Recall@25 (Hit Rate @ K)
- Mean Reciprocal Rank (MRR)
- Latency percentiles (mean, p50, p95, p99, min, max in ms)
- Executive ASCII table formatting for benchmark results
"""
from typing import List, Optional, Dict, Any, Sequence, Set
import numpy as np


def compute_retrieval_rank(
    retrieved_ids: Sequence[str],
    expected_id: str,
    acceptable_ids: Optional[Sequence[str]] = None,
    allow_acceptable: bool = True,
) -> Optional[int]:
    """
    Computes the 1-based rank of the target problem in the retrieved list.

    Args:
        retrieved_ids: Ordered sequence of problem IDs retrieved by the model.
        expected_id: The primary canonical target problem ID.
        acceptable_ids: Optional equivalent or acceptable variant problem IDs.
        allow_acceptable: If True, matches against expected_id OR acceptable_ids.
                          If False, matches only against expected_id (strict).

    Returns:
        1-based rank (int >= 1) of the first matching problem, or None if not found.
    """
    target_set: Set[str] = {expected_id.strip()}
    if allow_acceptable and acceptable_ids:
        for acc in acceptable_ids:
            if acc and isinstance(acc, str):
                target_set.add(acc.strip())

    for idx, cand_id in enumerate(retrieved_ids, start=1):
        if cand_id and cand_id.strip() in target_set:
            return idx
    return None


def calculate_recall_at_k(ranks: Sequence[Optional[int]], k: int) -> float:
    """
    Calculates Recall@K (Hit Rate @ K) across a sequence of ranks.

    Recall@K = (Number of queries with 1 <= rank <= K) / (Total queries).
    If total queries is 0, returns 0.0.
    """
    if not ranks:
        return 0.0
    if k <= 0:
        return 0.0

    hits = sum(1 for r in ranks if r is not None and 1 <= r <= k)
    return round(float(hits) / len(ranks), 4)


def recall_at_1(ranks: Sequence[Optional[int]]) -> float:
    """Recall@1 (Top-1 Accuracy)."""
    return calculate_recall_at_k(ranks, 1)


def recall_at_5(ranks: Sequence[Optional[int]]) -> float:
    """Recall@5 (Top-5 Accuracy)."""
    return calculate_recall_at_k(ranks, 5)


def recall_at_25(ranks: Sequence[Optional[int]]) -> float:
    """Recall@25 (Top-25 Accuracy)."""
    return calculate_recall_at_k(ranks, 25)


def calculate_mrr(ranks: Sequence[Optional[int]]) -> float:
    """
    Calculates Mean Reciprocal Rank (MRR):
        MRR = (1 / |Q|) * sum_{i=1}^{|Q|} (1 / rank_i)
    where (1 / rank_i) is 0.0 if the target is not found (rank is None or <= 0).

    Returns:
        float rounded to 4 decimal places. Returns 0.0 if ranks is empty.
    """
    if not ranks:
        return 0.0

    reciprocal_ranks = [
        (1.0 / r) if (r is not None and r > 0) else 0.0
        for r in ranks
    ]
    return round(float(sum(reciprocal_ranks) / len(ranks)), 4)


def calculate_latency_percentiles(latencies_ms: Sequence[float]) -> Dict[str, float]:
    """
    Calculates latency distribution statistics in milliseconds.

    Returns:
        Dict with keys: 'mean', 'p50', 'p95', 'p99', 'min', 'max'
    """
    if not latencies_ms:
        return {
            "mean": 0.0,
            "p50": 0.0,
            "p95": 0.0,
            "p99": 0.0,
            "min": 0.0,
            "max": 0.0,
        }

    arr = np.asarray(latencies_ms, dtype=np.float64)
    return {
        "mean": round(float(np.mean(arr)), 2),
        "p50": round(float(np.percentile(arr, 50)), 2),
        "p95": round(float(np.percentile(arr, 95)), 2),
        "p99": round(float(np.percentile(arr, 99)), 2),
        "min": round(float(np.min(arr)), 2),
        "max": round(float(np.max(arr)), 2),
    }


def compute_metrics_bundle(
    ranks: Sequence[Optional[int]],
    latencies_ms: Sequence[float],
) -> Dict[str, Any]:
    """
    Computes standard retrieval and latency metrics bundle for a collection of queries.
    """
    lat_stats = calculate_latency_percentiles(latencies_ms)
    return {
        "count": len(ranks),
        "recall_at_1": recall_at_1(ranks),
        "recall_at_5": recall_at_5(ranks),
        "recall_at_25": recall_at_25(ranks),
        "mrr": calculate_mrr(ranks),
        "latency_ms": lat_stats,
    }


def format_executive_ascii_table(
    benchmarks: Dict[str, Dict[str, Any]],
    title: str = "RETRIEVAL BENCHMARK RESULTS",
) -> str:
    """
    Formats an executive-ready ASCII comparison table.

    Args:
        benchmarks: Dict mapping model/run name to metrics bundle dict.
        title: Header banner title string.
    """
    headers = [
        "Configuration",
        "Queries",
        "R@1 (%)",
        "R@5 (%)",
        "R@25 (%)",
        "MRR",
        "p50 (ms)",
        "p95 (ms)",
        "Mean (ms)",
    ]

    rows = []
    for name, metrics in benchmarks.items():
        cnt = str(metrics.get("count", 0))
        r1 = f"{metrics.get('recall_at_1', 0.0) * 100:.1f}%"
        r5 = f"{metrics.get('recall_at_5', 0.0) * 100:.1f}%"
        r25 = f"{metrics.get('recall_at_25', 0.0) * 100:.1f}%"
        mrr = f"{metrics.get('mrr', 0.0):.4f}"
        lat = metrics.get("latency_ms", {})
        p50 = f"{lat.get('p50', 0.0):.2f}"
        p95 = f"{lat.get('p95', 0.0):.2f}"
        mean_lat = f"{lat.get('mean', 0.0):.2f}"

        rows.append([name, cnt, r1, r5, r25, mrr, p50, p95, mean_lat])

    # Determine column widths
    col_widths = [len(h) for h in headers]
    for row in rows:
        for idx, val in enumerate(row):
            col_widths[idx] = max(col_widths[idx], len(val))

    # Add padding
    col_widths = [w + 2 for w in col_widths]

    def make_divider(char: str = "-", corner: str = "+") -> str:
        parts = [char * w for w in col_widths]
        return corner + corner.join(parts) + corner

    def make_row(values: List[str]) -> str:
        cells = []
        for idx, val in enumerate(values):
            # Left align configuration, right align metrics
            if idx == 0:
                cells.append(f" {val.ljust(col_widths[idx] - 1)}")
            else:
                cells.append(f" {val.rjust(col_widths[idx] - 2)} ")
        return "|" + "|".join(cells) + "|"

    total_width = sum(col_widths) + len(col_widths) + 1
    banner_border = "=" * total_width
    banner_title = f"  {title.center(total_width - 4)}  "

    lines = [
        banner_border,
        banner_title,
        banner_border,
        make_divider("=", "+"),
        make_row(headers),
        make_divider("=", "+"),
    ]

    for row in rows:
        lines.append(make_row(row))
        lines.append(make_divider("-", "+"))

    return "\n".join(lines)
