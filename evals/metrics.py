"""
GritX Evaluation Suite — retrieval and latency metrics.

- Recall@1 / @5 / @25 (hit rate at K) and MRR
- Bootstrap 95% confidence intervals, because the eval sets are small
  (with 24 queries, one query moves recall by about 4 points)
- Latency percentiles in milliseconds
- A plain-text comparison table
"""
from typing import Any, Callable, Dict, List, Optional, Sequence, Set

import numpy as np

Rank = Optional[int]


def compute_retrieval_rank(
    retrieved_ids: Sequence[str],
    expected_id: str,
    acceptable_ids: Optional[Sequence[str]] = None,
    allow_acceptable: bool = False,
) -> Rank:
    """
    Returns the 1-based rank of the expected problem in `retrieved_ids`, or None.

    Scoring is strict by default: only `expected_id` counts. `acceptable_ids` are
    meant for the same problem hosted on another platform, never a sibling variant,
    and only count when `allow_acceptable` is True.
    """
    targets: Set[str] = {expected_id.strip()}
    if allow_acceptable and acceptable_ids:
        targets.update(a.strip() for a in acceptable_ids if a and isinstance(a, str))

    for idx, cand_id in enumerate(retrieved_ids, start=1):
        if cand_id and cand_id.strip() in targets:
            return idx
    return None


def count_hits(ranks: Sequence[Rank], k: int) -> int:
    """Number of queries whose expected problem ranked within the top K."""
    return sum(1 for r in ranks if r is not None and 1 <= r <= k)


def calculate_recall_at_k(ranks: Sequence[Rank], k: int) -> float:
    """Recall@K = queries with 1 <= rank <= K, divided by all queries (0.0 if empty)."""
    if not ranks or k <= 0:
        return 0.0
    return round(count_hits(ranks, k) / len(ranks), 4)


def recall_at_1(ranks: Sequence[Rank]) -> float:
    return calculate_recall_at_k(ranks, 1)


def recall_at_5(ranks: Sequence[Rank]) -> float:
    return calculate_recall_at_k(ranks, 5)


def recall_at_25(ranks: Sequence[Rank]) -> float:
    return calculate_recall_at_k(ranks, 25)


def calculate_mrr(ranks: Sequence[Rank]) -> float:
    """Mean reciprocal rank; a query whose answer was not retrieved contributes 0."""
    if not ranks:
        return 0.0
    return round(float(np.mean([1.0 / r if r is not None and r > 0 else 0.0 for r in ranks])), 4)


def bootstrap_ci(
    ranks: Sequence[Rank],
    statistic: Callable[[Sequence[Rank]], float],
    n_resamples: int = 2000,
    confidence: float = 0.95,
    seed: int = 0,
) -> List[float]:
    """
    Percentile bootstrap interval for `statistic` over the queries.

    Seeded, so the same ranks always give the same interval.
    """
    if not ranks:
        return [0.0, 0.0]
    rng = np.random.default_rng(seed)
    items = list(ranks)
    n = len(items)
    samples = [
        statistic([items[i] for i in rng.integers(0, n, size=n)])
        for _ in range(n_resamples)
    ]
    alpha = (1.0 - confidence) / 2.0
    lo, hi = np.quantile(samples, [alpha, 1.0 - alpha])
    return [round(float(lo), 4), round(float(hi), 4)]


def calculate_latency_percentiles(latencies_ms: Sequence[float]) -> Dict[str, float]:
    """Mean, p50, p95, p99, min and max in milliseconds."""
    if not latencies_ms:
        return {k: 0.0 for k in ("mean", "p50", "p95", "p99", "min", "max")}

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
    ranks: Sequence[Rank],
    latencies_ms: Sequence[float],
) -> Dict[str, Any]:
    """Recall, hit counts, MRR, bootstrap intervals and latency for one set of queries."""
    return {
        "count": len(ranks),
        "hits_at_1": count_hits(ranks, 1),
        "hits_at_5": count_hits(ranks, 5),
        "hits_at_25": count_hits(ranks, 25),
        "recall_at_1": recall_at_1(ranks),
        "recall_at_5": recall_at_5(ranks),
        "recall_at_25": recall_at_25(ranks),
        "mrr": calculate_mrr(ranks),
        "recall_at_5_ci95": bootstrap_ci(ranks, recall_at_5),
        "mrr_ci95": bootstrap_ci(ranks, calculate_mrr),
        "latency_ms": calculate_latency_percentiles(latencies_ms),
    }


def format_results_table(rows: Dict[str, Dict[str, Any]], title: str = "RETRIEVAL RESULTS") -> str:
    """
    Plain-text table: one row per configuration, hit counts shown next to rates.

    `rows` maps a configuration label to a metrics bundle.
    """
    headers = ["Configuration", "n", "R@1", "R@5", "R@5 95% CI", "R@25", "MRR", "p50 ms", "p95 ms"]

    def pct(x: float) -> str:
        return f"{x * 100:.0f}%"

    body = []
    for name, m in rows.items():
        n = m.get("count", 0)
        lo, hi = m.get("recall_at_5_ci95", [0.0, 0.0])
        lat = m.get("latency_ms", {})
        body.append([
            name,
            str(n),
            f"{m.get('hits_at_1', 0)}/{n} {pct(m.get('recall_at_1', 0.0))}",
            f"{m.get('hits_at_5', 0)}/{n} {pct(m.get('recall_at_5', 0.0))}",
            f"{pct(lo)}-{pct(hi)}",
            f"{m.get('hits_at_25', 0)}/{n} {pct(m.get('recall_at_25', 0.0))}",
            f"{m.get('mrr', 0.0):.3f}",
            f"{lat.get('p50', 0.0):.1f}",
            f"{lat.get('p95', 0.0):.1f}",
        ])

    widths = [max(len(r[i]) for r in [headers] + body) for i in range(len(headers))]

    def line(values: List[str]) -> str:
        cells = [values[0].ljust(widths[0])] + [v.rjust(w) for v, w in zip(values[1:], widths[1:])]
        return "| " + " | ".join(cells) + " |"

    rule = "+" + "+".join("-" * (w + 2) for w in widths) + "+"
    out = [title, rule, line(headers), rule]
    out += [line(r) for r in body]
    out.append(rule)
    return "\n".join(out)
