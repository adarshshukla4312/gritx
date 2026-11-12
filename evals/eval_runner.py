"""
GritX Evaluation Suite — Problem Retrieval Benchmarking Runner.

Executes and benchmarks retrieval performance across:
- Mode A (keyword): Token BM25 over title, description, and tags
- Mode B (semantic): Dense vector cosine similarity via FastEmbed BAAI/bge-small-en-v1.5
- Mode C (hybrid): Production composite (semantic + tag overlap + title resonance)

Computes Recall@1, Recall@5, Recall@25, MRR, and Latency percentiles (mean, p50, p95).
Supports filtering by splits:
- Real lecture problems (evals/data/real_labels_24.jsonl)
- Synthetic problems (evals/data/synthetic_labels.jsonl)
- Combined (evals/data/retrieval_labels.jsonl)

Produces executive ASCII comparison tables and outputs detailed JSON reports to
evals/reports/benchmark_results.json.
"""
import os
import sys
import json
import time
import logging
import argparse
from pathlib import Path
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional, Tuple, Sequence

# Set repo root on sys.path
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from config import DB_PATH
from evals.bm25 import BM25Index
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

logger = logging.getLogger("eval_runner")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")


def ensure_data_directories(eval_dir: Path) -> Tuple[Path, Path]:
    """Ensures data and reports directories exist."""
    data_dir = eval_dir / "data"
    reports_dir = eval_dir / "reports"
    data_dir.mkdir(parents=True, exist_ok=True)
    reports_dir.mkdir(parents=True, exist_ok=True)
    return data_dir, reports_dir


def load_catalog(catalog_path: Path) -> Tuple[List[Dict[str, Any]], Dict[str, Dict[str, Any]]]:
    """Loads problems.json catalog."""
    if not catalog_path.exists():
        raise FileNotFoundError(f"Problem catalog not found at {catalog_path}")

    with open(catalog_path, "r", encoding="utf-8") as f:
        problems = json.load(f)

    problem_map = {p["id"]: p for p in problems}
    return problems, problem_map


def load_dataset_split(
    file_path: Path,
    catalog_ids: set,
    fallback_split: str = "custom",
) -> List[Dict[str, Any]]:
    """
    Loads queries from a JSONL file and validates schema.
    """
    if not file_path.exists():
        logger.warning(f"File not found: {file_path}")
        return []

    records = []
    with open(file_path, "r", encoding="utf-8") as f:
        for line_num, line in enumerate(f, start=1):
            line = line.strip()
            if not line:
                continue
            try:
                item = json.loads(line)
            except json.JSONDecodeError as e:
                logger.error(f"Malformed JSON on line {line_num} of {file_path}: {e}")
                continue

            query = item.get("query") or item.get("problem_desc") or item.get("description") or ""
            expected = item.get("expected") or item.get("expected_id") or ""
            acceptable = item.get("acceptable") or item.get("acceptable_ids") or []
            if isinstance(acceptable, str):
                acceptable = [acceptable]

            # Patterns or topic
            patterns = item.get("patterns")
            if patterns is None:
                topic = item.get("topic")
                patterns = [topic] if topic else []
            elif isinstance(patterns, str):
                patterns = [patterns]

            # In catalog verification
            in_catalog = item.get("in_catalog")
            if in_catalog is None:
                in_catalog = (expected in catalog_ids)

            split = item.get("split") or fallback_split

            record = {
                "id": str(item.get("id") or f"{split}-{line_num}"),
                "split": split,
                "topic": item.get("topic") or (patterns[0] if patterns else "General"),
                "query": query,
                "patterns": patterns,
                "expected": expected,
                "acceptable": acceptable,
                "in_catalog": bool(in_catalog),
                "variant_trap": bool(item.get("variant_trap", False)),
                "notes": item.get("notes", ""),
            }
            records.append(record)

    logger.info(f"Loaded {len(records)} records from {file_path.name}")
    return records


def sync_combined_dataset(data_dir: Path, catalog_ids: set) -> Path:
    """
    Ensures evals/data/retrieval_labels.jsonl is created by combining
    real_labels_24.jsonl and synthetic_labels.jsonl.
    Always regenerates if either source file exists to ensure freshness.
    """
    combined_path = data_dir / "retrieval_labels.jsonl"
    real_path = data_dir / "real_labels_24.jsonl"
    synth_path = data_dir / "synthetic_labels.jsonl"

    combined_records = []
    if real_path.exists():
        combined_records.extend(load_dataset_split(real_path, catalog_ids, "real"))
    if synth_path.exists():
        combined_records.extend(load_dataset_split(synth_path, catalog_ids, "synthetic"))

    if combined_records:
        with open(combined_path, "w", encoding="utf-8") as f:
            for rec in combined_records:
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        logger.info(f"Generated combined dataset at {combined_path} ({len(combined_records)} queries).")

    return combined_path


class RetrievalEvaluator:
    """
    Runs retrieval queries through various search engines and measures metrics.
    """

    def __init__(
        self,
        catalog_path: Path = REPO_ROOT / "data" / "problems.json",
        db_path: Path = DB_PATH,
    ):
        self.catalog_path = Path(catalog_path)
        self.db_path = Path(db_path)
        self.problems, self.problem_map = load_catalog(self.catalog_path)
        self.catalog_ids = set(self.problem_map.keys())

        # Lazy initialized indexes
        self._bm25_index: Optional[BM25Index] = None
        self._dense_initialized = False

    def get_bm25_index(self) -> BM25Index:
        """Initializes or returns BM25 index."""
        if self._bm25_index is None:
            logger.info("Building BM25 catalog index...")
            t0 = time.perf_counter()
            self._bm25_index = BM25Index(self.problems)
            dt = (time.perf_counter() - t0) * 1000
            logger.info(f"BM25 index built with {self._bm25_index.N} documents in {dt:.1f} ms.")
        return self._bm25_index

    def warmup_dense(self) -> None:
        """Pre-loads vector embeddings and warm-up inference."""
        if not self._dense_initialized:
            logger.info("Warming up FastEmbed model and loading vector cache...")
            from pipeline.embedding import semantic_search, build_query_document, load_vector_cache
            load_vector_cache(self.db_path)
            q_warm = build_query_document("warmup query", ["Array"])
            semantic_search(q_warm, self.db_path, top_k=5)
            self._dense_initialized = True
            logger.info("FastEmbed dense vector cache ready.")

    def run_query(
        self,
        mode: str,
        query: str,
        patterns: List[str],
        top_k: int = 25,
    ) -> Tuple[List[str], float]:
        """
        Executes a single query and returns (retrieved_problem_ids, latency_ms).
        """
        mode = mode.lower()
        t0 = time.perf_counter()

        if mode in ("keyword", "bm25", "mode_a"):
            bm25 = self.get_bm25_index()
            results = bm25.search(query, patterns=patterns, top_k=top_k)
            retrieved_ids = [c["problem_id"] for c in results]

        elif mode in ("semantic", "dense", "mode_b"):
            self.warmup_dense()
            from pipeline.embedding import semantic_search, build_query_document
            q_doc = build_query_document(query, patterns)
            results = semantic_search(q_doc, self.db_path, top_k=top_k)
            retrieved_ids = [prob["id"] for prob, _ in results]

        elif mode in ("hybrid", "production", "mode_c"):
            self.warmup_dense()
            from pipeline.match_db import find_candidates
            results = find_candidates(query, patterns, top_k=top_k, db_path=self.db_path)
            retrieved_ids = [c["problem_id"] for c in results]

        else:
            raise ValueError(f"Unknown retrieval mode: {mode}. Choose 'bm25', 'semantic', or 'hybrid'.")

        dt_ms = (time.perf_counter() - t0) * 1000
        return retrieved_ids, dt_ms

    def evaluate_dataset(
        self,
        records: List[Dict[str, Any]],
        mode: str,
        top_k: int = 25,
        allow_acceptable: bool = True,
    ) -> Dict[str, Any]:
        """
        Evaluates a list of query records under the given retrieval mode.
        """
        if not records:
            return {"count": 0, "results": [], "overall": {}, "in_catalog": {}}

        query_results = []
        all_ranks: List[Optional[int]] = []
        all_latencies: List[float] = []

        in_cat_ranks: List[Optional[int]] = []
        in_cat_latencies: List[float] = []

        for item in records:
            q = item["query"]
            patterns = item.get("patterns", [])
            expected = item.get("expected", "")
            acceptable = item.get("acceptable", [])
            in_catalog = item.get("in_catalog", True)

            retrieved_ids, dt_ms = self.run_query(mode, q, patterns, top_k=top_k)
            rank = compute_retrieval_rank(retrieved_ids, expected, acceptable, allow_acceptable=allow_acceptable)

            eval_item = {
                "id": item["id"],
                "split": item.get("split", "custom"),
                "topic": item.get("topic", "General"),
                "expected": expected,
                "acceptable": acceptable,
                "in_catalog": in_catalog,
                "variant_trap": item.get("variant_trap", False),
                "rank": rank,
                "hit_at_1": (rank == 1),
                "hit_at_5": (rank is not None and 1 <= rank <= 5),
                "hit_at_25": (rank is not None and 1 <= rank <= 25),
                "reciprocal_rank": (1.0 / rank) if (rank is not None and rank > 0) else 0.0,
                "latency_ms": round(dt_ms, 2),
                "top_retrieved": retrieved_ids[:5],
            }
            query_results.append(eval_item)

            all_ranks.append(rank)
            all_latencies.append(dt_ms)

            if in_catalog:
                in_cat_ranks.append(rank)
                in_cat_latencies.append(dt_ms)

        overall_metrics = compute_metrics_bundle(all_ranks, all_latencies)
        in_cat_metrics = compute_metrics_bundle(in_cat_ranks, in_cat_latencies)

        return {
            "mode": mode,
            "count": len(records),
            "in_catalog_count": len(in_cat_ranks),
            "out_of_catalog_count": len(records) - len(in_cat_ranks),
            "overall": overall_metrics,
            "in_catalog_only": in_cat_metrics,
            "queries": query_results,
        }


def format_split_comparison_table(
    all_eval_results: Dict[str, Dict[str, Dict[str, Any]]],
    in_catalog_only: bool = False,
) -> str:
    """
    Formats a multi-split, multi-mode executive ASCII comparison table.

    Args:
        all_eval_results: Dict mapping split_name -> {mode_name: eval_result_dict}
        in_catalog_only: If True, uses in_catalog_only metrics instead of overall
    """
    benchmarks_for_table = {}
    scope_label = "In-Catalog" if in_catalog_only else "All Queries"

    for split_name, modes in all_eval_results.items():
        for mode_name, result in modes.items():
            metrics_key = "in_catalog_only" if in_catalog_only else "overall"
            metrics = result.get(metrics_key, {})
            row_label = f"[{split_name.upper()}] {mode_name.upper()}"
            benchmarks_for_table[row_label] = metrics

    title = f"RETRIEVAL BENCHMARK RESULTS ({scope_label.upper()})"
    return format_executive_ascii_table(benchmarks_for_table, title=title)


def main():
    parser = argparse.ArgumentParser(description="GritX Retrieval Evaluation & Benchmarking Suite")
    parser.add_argument(
        "--mode",
        choices=["bm25", "keyword", "semantic", "dense", "hybrid", "all"],
        default="all",
        help="Retrieval search mode to benchmark (default: all)",
    )
    parser.add_argument(
        "--split",
        choices=["real", "synthetic", "combined", "all"],
        default="all",
        help="Dataset split to evaluate (default: all)",
    )
    parser.add_argument(
        "--catalog",
        type=Path,
        default=REPO_ROOT / "data" / "problems.json",
        help="Path to problems.json catalog",
    )
    parser.add_argument(
        "--db-path",
        type=Path,
        default=DB_PATH,
        help="Path to dsa_tool.db SQLite database",
    )
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=REPO_ROOT / "evals" / "data",
        help="Path to evaluation datasets directory",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=REPO_ROOT / "evals" / "reports" / "benchmark_results.json",
        help="Path for benchmark results JSON report",
    )
    parser.add_argument(
        "--top-k",
        type=int,
        default=25,
        help="Number of candidates to retrieve per query (default: 25)",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Strict matching mode: only match exact expected ID, ignoring acceptable variants",
    )
    parser.add_argument(
        "--verbose",
        action="store_true",
        help="Print detailed results for every individual query",
    )

    args = parser.parse_args()

    data_dir, reports_dir = ensure_data_directories(REPO_ROOT / "evals")
    evaluator = RetrievalEvaluator(catalog_path=args.catalog, db_path=args.db_path)

    # Sync combined dataset if both real and synthetic exist
    sync_combined_dataset(data_dir, evaluator.catalog_ids)

    # Identify splits to load
    split_files = {
        "real": data_dir / "real_labels_24.jsonl",
        "synthetic": data_dir / "synthetic_labels.jsonl",
        "combined": data_dir / "retrieval_labels.jsonl",
    }

    selected_splits: Dict[str, List[Dict[str, Any]]] = {}
    splits_to_load = [args.split] if args.split != "all" else ["real", "synthetic", "combined"]

    for sp in splits_to_load:
        fp = split_files.get(sp)
        if fp and fp.exists():
            records = load_dataset_split(fp, evaluator.catalog_ids, fallback_split=sp)
            if records:
                selected_splits[sp] = records
        else:
            logger.warning(f"Split file '{sp}' does not exist at {fp}, skipping.")

    if not selected_splits:
        logger.error("No valid dataset splits found to benchmark. Please verify dataset files.")
        sys.exit(1)

    # Identify modes to benchmark
    if args.mode == "all":
        modes_to_run = [
            ("Mode A (BM25 Keyword)", "bm25"),
            ("Mode B (Dense Semantic)", "semantic"),
            ("Mode C (Hybrid Composite)", "hybrid"),
        ]
    elif args.mode in ("bm25", "keyword"):
        modes_to_run = [("Mode A (BM25 Keyword)", "bm25")]
    elif args.mode in ("semantic", "dense"):
        modes_to_run = [("Mode B (Dense Semantic)", "semantic")]
    elif args.mode == "hybrid":
        modes_to_run = [("Mode C (Hybrid Composite)", "hybrid")]
    else:
        modes_to_run = [(args.mode, args.mode)]

    allow_acceptable = not args.strict

    # Run evaluations
    all_eval_results: Dict[str, Dict[str, Dict[str, Any]]] = {}
    detailed_flat_results = []

    for split_name, records in selected_splits.items():
        all_eval_results[split_name] = {}
        for mode_display_name, mode_id in modes_to_run:
            logger.info(f"Running benchmark on Split: '{split_name}' | Mode: '{mode_display_name}' ({len(records)} queries)...")
            eval_res = evaluator.evaluate_dataset(
                records=records,
                mode=mode_id,
                top_k=args.top_k,
                allow_acceptable=allow_acceptable,
            )
            all_eval_results[split_name][mode_display_name] = eval_res

            for q_res in eval_res["queries"]:
                q_copy = dict(q_res)
                q_copy["mode"] = mode_display_name
                q_copy["split"] = split_name
                detailed_flat_results.append(q_copy)

                if args.verbose:
                    status = "HIT" if q_res["hit_at_5"] else "MISS"
                    rank_str = f"#{q_res['rank']}" if q_res["rank"] else "NOT FOUND"
                    print(f"[{status}] [{split_name}] {q_res['id']} expected={q_res['expected']} rank={rank_str} ({q_res['latency_ms']} ms)")

    # Print Executive ASCII Summary Tables
    print("\n" + "=" * 105)
    print("GRITX RETRIEVAL BENCHMARK SUMMARY (ALL QUERIES)")
    print("=" * 105)
    overall_table = format_split_comparison_table(all_eval_results, in_catalog_only=False)
    print(overall_table)

    print("\n" + "=" * 105)
    print("GRITX RETRIEVAL BENCHMARK SUMMARY (IN-CATALOG QUERIES ONLY)")
    print("=" * 105)
    incat_table = format_split_comparison_table(all_eval_results, in_catalog_only=True)
    print(incat_table)

    # Save JSON Report
    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    report_payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "evaluation_settings": {
            "top_k": args.top_k,
            "allow_acceptable_variants": allow_acceptable,
            "strict_mode": args.strict,
            "catalog_path": str(args.catalog),
            "db_path": str(args.db_path),
        },
        "splits_evaluated": list(selected_splits.keys()),
        "modes_evaluated": [m[0] for m in modes_to_run],
        "summary": all_eval_results,
        "detailed_queries": detailed_flat_results,
    }

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(report_payload, f, indent=2, ensure_ascii=False)

    logger.info(f"Benchmark results successfully exported to: {output_path}")


if __name__ == "__main__":
    main()
