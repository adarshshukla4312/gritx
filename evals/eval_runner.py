"""
GritX Evaluation Suite — problem retrieval benchmark.

Question it answers: given what the pipeline extracted about a lecture problem,
does retrieval put the correct catalog problem near the top?

Retrieval modes
- bm25:   keyword search (evals/bm25.py)
- dense:  bge-small embeddings, cosine similarity (pipeline/embedding.py)
- hybrid: the app's production scorer, 0.85 dense + 0.10 tags + 0.05 title (pipeline/match_db.py)

Catalogs
- baseline: data/problems.json limited to the IDs in evals/data/catalog_baseline_ids.txt,
            i.e. the catalog before any problems were added for this eval
- full:     data/problems.json as it is now
Every mode searches the same catalog, through an isolated SQLite database built
for that catalog and cached in evals/.cache/, so app data never leaks in.

Query modes (real split only)
- per-problem: one search per extracted problem
- lecture:     one search per lecture over all its problems joined together, which
               is what pipeline/identify_problem.py does today

Scoring is strict: only `expected` counts. Problems with no answer in the active
catalog are excluded from recall and reported as coverage instead.

Usage
    python evals/eval_runner.py                      # both catalogs, all splits and modes
    python evals/eval_runner.py --catalog full --split real --mode bm25 --verbose
"""
import argparse
import hashlib
import json
import logging
import platform
import statistics
import subprocess
import sys
import time
from collections import OrderedDict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from evals.bm25 import BM25Index
from evals.metrics import compute_metrics_bundle, compute_retrieval_rank, format_results_table

EVAL_DIR = REPO_ROOT / "evals"
DATA_DIR = EVAL_DIR / "data"
CACHE_DIR = EVAL_DIR / ".cache"
REPORTS_DIR = EVAL_DIR / "reports"
CATALOG_JSON = REPO_ROOT / "data" / "problems.json"
BASELINE_IDS = DATA_DIR / "catalog_baseline_ids.txt"
# real_v2 has the same queries and labels as the frozen v1 (real.jsonl) but only the tags
# the pipeline actually produces: none per problem, plus the lecture's topics/techniques.
SPLIT_FILES = {"real": DATA_DIR / "real_v2.jsonl", "synthetic": DATA_DIR / "synthetic.jsonl"}
MODES = ("bm25", "dense", "hybrid")

logger = logging.getLogger("eval_runner")


# ─── Data ────────────────────────────────────────────────────────────────────

def load_catalog(name: str, catalog_json: Path = CATALOG_JSON, baseline_ids: Path = BASELINE_IDS) -> List[Dict[str, Any]]:
    """Returns the problems in the named catalog ('baseline' or 'full')."""
    with open(catalog_json, "r", encoding="utf-8") as f:
        problems = json.load(f)
    if name == "full":
        return problems
    if name == "baseline":
        keep = {
            line.strip() for line in baseline_ids.read_text(encoding="utf-8").splitlines()
            if line.strip() and not line.startswith("#")
        }
        return [p for p in problems if p["id"] in keep]
    raise ValueError(f"Unknown catalog '{name}' (expected 'baseline' or 'full')")


def catalog_fingerprint(problems: Sequence[Dict[str, Any]]) -> str:
    blob = json.dumps(list(problems), sort_keys=True, ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(blob).hexdigest()[:12]


def load_split(path: Path) -> List[Dict[str, Any]]:
    """Loads one JSONL split and checks every row has the fields the runner needs."""
    records = []
    with open(path, "r", encoding="utf-8") as f:
        for line_num, line in enumerate(f, start=1):
            if not line.strip():
                continue
            item = json.loads(line)
            for field in ("id", "query", "expected"):
                if field not in item:
                    raise ValueError(f"{path.name}:{line_num} is missing '{field}'")
            item.setdefault("acceptable", [])
            item.setdefault("patterns", [])
            records.append(item)
    ids = [r["id"] for r in records]
    if len(ids) != len(set(ids)):
        raise ValueError(f"{path.name} has duplicate ids")
    return records


def group_by_lecture(records: Sequence[Dict[str, Any]]) -> "OrderedDict[str, List[Dict[str, Any]]]":
    """Groups real-split records by lecture, keeping problem order."""
    groups: "OrderedDict[str, List[Dict[str, Any]]]" = OrderedDict()
    for r in sorted(records, key=lambda r: (r["lecture_id"], r.get("problem_index", 0))):
        groups.setdefault(r["lecture_id"], []).append(r)
    return groups


def lecture_query(records: Sequence[Dict[str, Any]]) -> Dict[str, Any]:
    """One combined query for a lecture, mirroring the app before per-problem retrieval."""
    if records and "lecture_patterns" in records[0]:
        return {"query": " ".join(r["query"] for r in records), "patterns": list(records[0]["lecture_patterns"])}
    patterns: List[str] = []
    for r in records:
        patterns += [p for p in r["patterns"] if p not in patterns]
    return {"query": " ".join(r["query"] for r in records), "patterns": patterns}


# ─── Retrieval ───────────────────────────────────────────────────────────────

def build_eval_db(problems: Sequence[Dict[str, Any]], cache_dir: Path = CACHE_DIR) -> Path:
    """
    Builds (or reuses) an isolated SQLite DB holding exactly `problems` plus their
    embeddings, so dense and hybrid search see the same catalog as BM25.
    """
    from db.schema import init_db, load_problems_from_json
    from pipeline.embedding import sync_problem_embeddings_in_db

    cache_dir.mkdir(parents=True, exist_ok=True)
    fp = catalog_fingerprint(problems)
    db_path = cache_dir / f"catalog-{fp}.db"
    if not db_path.exists():
        tmp_json = cache_dir / f"catalog-{fp}.json"
        tmp_json.write_text(json.dumps(list(problems), ensure_ascii=False), encoding="utf-8")
        init_db(db_path)
        load_problems_from_json(db_path, tmp_json)
        tmp_json.unlink()
    # Fills in any missing embeddings (all of them on first build).
    sync_problem_embeddings_in_db(db_path)

    import sqlite3
    conn = sqlite3.connect(db_path)
    total, embedded = conn.execute("SELECT count(*), sum(embedding IS NOT NULL) FROM problems").fetchone()
    conn.close()
    if total != len(problems) or embedded != total:
        raise RuntimeError(f"Eval DB {db_path.name} is inconsistent: {total} problems, {embedded} embedded")
    return db_path


class Retrievers:
    """BM25, dense and hybrid search over one pinned catalog."""

    def __init__(self, problems: Sequence[Dict[str, Any]], db_path: Path):
        from pipeline.embedding import invalidate_cache

        self.db_path = db_path
        self.bm25 = BM25Index(problems)
        # pipeline.embedding keeps a process-wide vector cache; drop vectors from any other catalog.
        invalidate_cache()

    def search(self, mode: str, query: str, patterns: Sequence[str], top_k: int) -> List[str]:
        if mode == "bm25":
            return [c["problem_id"] for c in self.bm25.search(query, patterns=patterns, top_k=top_k)]
        if mode == "dense":
            from pipeline.embedding import build_query_document, semantic_search
            hits = semantic_search(build_query_document(query, list(patterns)), self.db_path, top_k=top_k)
            return [prob["id"] for prob, _ in hits]
        if mode == "hybrid":
            from pipeline.match_db import find_candidates
            cands = find_candidates(query, list(patterns), top_k=top_k, db_path=self.db_path)
            # find_candidates silently falls back to keyword scoring if dense search fails;
            # that would be a different system, so stop instead of reporting it as hybrid.
            if cands and "dense_score" not in cands[0]:
                raise RuntimeError("hybrid retrieval fell back to keyword scoring; dense search is unavailable")
            return [c["problem_id"] for c in cands]
        raise ValueError(f"Unknown mode '{mode}'")

    def warm_up(self, modes: Sequence[str]) -> None:
        """Loads models and vector caches so the first timed query isn't a cold start."""
        for mode in modes:
            self.search(mode, "warm-up query about arrays", ["Array"], top_k=5)


def timed_search(retr: Retrievers, mode: str, query: str, patterns: Sequence[str], top_k: int, reps: int):
    """Runs one search `reps` times; returns (ids, median latency in ms)."""
    ids: Optional[List[str]] = None
    latencies = []
    for _ in range(reps):
        t0 = time.perf_counter()
        out = retr.search(mode, query, patterns, top_k)
        latencies.append((time.perf_counter() - t0) * 1000)
        if ids is not None and out != ids:
            raise RuntimeError(f"{mode} returned different results across repetitions")
        ids = out
    return ids or [], statistics.median(latencies)


def evaluate(
    retr: Retrievers,
    records: Sequence[Dict[str, Any]],
    mode: str,
    catalog_ids: set,
    query_mode: str = "per-problem",
    top_k: int = 25,
    reps: int = 3,
    allow_acceptable: bool = False,
) -> Dict[str, Any]:
    """Scores one (split, mode, query mode) configuration against the active catalog."""
    def scorable(r):
        return r["expected"] is not None and r["expected"] in catalog_ids

    rows, ranks, latencies = [], [], []

    def score(rec, ids, latency_ms):
        rank = compute_retrieval_rank(ids, rec["expected"], rec["acceptable"], allow_acceptable=allow_acceptable)
        ranks.append(rank)
        rows.append({"id": rec["id"], "expected": rec["expected"], "rank": rank,
                     "top5": ids[:5], "latency_ms": round(latency_ms, 2)})

    if query_mode == "per-problem":
        for rec in records:
            if not scorable(rec):
                continue
            ids, lat = timed_search(retr, mode, rec["query"], rec["patterns"], top_k, reps)
            latencies.append(lat)
            score(rec, ids, lat)
    elif query_mode == "lecture":
        for lecture_recs in group_by_lecture(records).values():
            # Every extracted problem goes into the combined query, as in the app.
            q = lecture_query(lecture_recs)
            ids, lat = timed_search(retr, mode, q["query"], q["patterns"], top_k, reps)
            latencies.append(lat)
            for rec in lecture_recs:
                if scorable(rec):
                    score(rec, ids, lat)
    else:
        raise ValueError(f"Unknown query mode '{query_mode}'")

    metrics = compute_metrics_bundle(ranks, latencies)
    metrics["coverage"] = {"scored": len(ranks), "total": len(records)}
    return {"metrics": metrics, "queries": rows}


# ─── CLI ─────────────────────────────────────────────────────────────────────

def _git_state() -> Dict[str, Any]:
    def run(*args):
        return subprocess.run(["git", *args], cwd=REPO_ROOT, capture_output=True, text=True).stdout.strip()
    return {"commit": run("rev-parse", "--short", "HEAD"), "dirty": bool(run("status", "--porcelain", "--", "evals", "data", "pipeline"))}


def main(argv: Optional[Sequence[str]] = None) -> None:
    parser = argparse.ArgumentParser(description="GritX problem retrieval benchmark")
    parser.add_argument("--catalog", choices=["baseline", "full", "both"], default="both")
    parser.add_argument("--split", choices=["real", "synthetic", "all"], default="all")
    parser.add_argument("--mode", choices=[*MODES, "all"], default="all")
    parser.add_argument("--query-mode", choices=["per-problem", "lecture", "both"], default="both",
                        help="lecture mode applies to the real split only")
    parser.add_argument("--top-k", type=int, default=25)
    parser.add_argument("--reps", type=int, default=3, help="timed repetitions per query; latency is the median")
    parser.add_argument("--lenient", action="store_true", help="also count `acceptable` IDs as correct")
    parser.add_argument("--output", type=Path, default=REPORTS_DIR / "latest.json")
    parser.add_argument("--verbose", action="store_true", help="print every query's rank")
    args = parser.parse_args(argv)

    logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s")
    catalogs = ["baseline", "full"] if args.catalog == "both" else [args.catalog]
    splits = ["real", "synthetic"] if args.split == "all" else [args.split]
    modes = list(MODES) if args.mode == "all" else [args.mode]
    query_modes = ["per-problem", "lecture"] if args.query_mode == "both" else [args.query_mode]
    data = {s: load_split(SPLIT_FILES[s]) for s in splits}

    report: Dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "git": _git_state(),
        "machine": {"platform": platform.platform(), "processor": platform.processor(), "python": platform.python_version()},
        "settings": {"top_k": args.top_k, "reps": args.reps, "scoring": "lenient" if args.lenient else "strict"},
        "catalogs": {},
    }

    for cat_name in catalogs:
        problems = load_catalog(cat_name)
        catalog_ids = {p["id"] for p in problems}
        retr = Retrievers(problems, build_eval_db(problems))
        retr.warm_up(modes)

        table_rows: "OrderedDict[str, Dict[str, Any]]" = OrderedDict()
        cat_report: Dict[str, Any] = {"size": len(problems), "fingerprint": catalog_fingerprint(problems), "results": {}}
        for split in splits:
            for qm in query_modes:
                if qm == "lecture" and split != "real":
                    continue
                for mode in modes:
                    res = evaluate(retr, data[split], mode, catalog_ids, query_mode=qm,
                                   top_k=args.top_k, reps=args.reps, allow_acceptable=args.lenient)
                    label = f"{split} | {qm} | {mode}"
                    table_rows[label] = res["metrics"]
                    cat_report["results"][label] = res
                    if args.verbose:
                        for row in res["queries"]:
                            print(f"  [{label}] {row['id']:36} expected={row['expected']:36} rank={row['rank']}")

        cov = {s: (sum(1 for r in data[s] if r["expected"] in catalog_ids), len(data[s])) for s in splits}
        cov_text = ", ".join(f"{s} {a}/{b}" for s, (a, b) in cov.items())
        print()
        print(format_results_table(table_rows, title=(
            f"CATALOG '{cat_name}' ({len(problems)} problems) | answers in catalog: {cov_text} | "
            f"scoring: {report['settings']['scoring']} | latency: median of {args.reps} warm runs")))
        report["catalogs"][cat_name] = cat_report

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nFull report: {args.output}")


if __name__ == "__main__":
    main()
