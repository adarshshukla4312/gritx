#!/usr/bin/env python3
"""
scripts/replay_candidates.py

Shows, for already-processed lectures, which candidates step 3 would hand the LLM.
It calls the app's own build_candidate_blocks, so it cannot drift from what the app
does, and searches the pinned eval catalog (data/problems.json) rather than a local
database that may hold stale entries. Labels come from evals/data/real.jsonl.

Free: retrieval only, no LLM calls. The lecture database is opened read-only.

    python scripts/replay_candidates.py --lectures-db C:\\DSA\\dsa-tool\\data\\dsa_tool.db
"""
from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from pathlib import Path
from typing import Any, Dict

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from config import DB_PATH
from evals.eval_runner import SPLIT_FILES, build_eval_db, load_catalog
from pipeline.embedding import invalidate_cache
from pipeline.identify_problem import PER_PROBLEM_TOP_K, build_candidate_blocks


def load_eval_labels(path: Path) -> Dict[tuple, Dict[str, Any]]:
    """Real-split labels keyed by (lecture_id, problem_index)."""
    labels = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            item = json.loads(line)
            labels[(item["lecture_id"], int(item["problem_index"]))] = item
    return labels


def replay_candidates(lectures_db: Path, top_k: int = PER_PROBLEM_TOP_K) -> Dict[str, Any]:
    conn = sqlite3.connect(lectures_db.as_uri() + "?mode=ro", uri=True)
    lectures = conn.execute(
        "SELECT id, problems_discussed, topics, techniques FROM lectures ORDER BY id"
    ).fetchall()
    conn.close()

    labels = load_eval_labels(SPLIT_FILES["real"])
    catalog = load_catalog("full")
    catalog_db = build_eval_db(catalog)
    invalidate_cache()

    print(f"Catalog: {len(catalog)} problems | lectures: {lectures_db} ({len(lectures)}) | top-{top_k}\n")
    scorable = hits = uncataloged = 0
    for lec_id, probs_json, topics_json, techs_json in lectures:
        problems = json.loads(probs_json or "[]")
        lecture_patterns = list(dict.fromkeys(json.loads(topics_json or "[]") + json.loads(techs_json or "[]")))
        _, candidates_by_ref = build_candidate_blocks(
            problems, catalog, lecture_patterns, top_k=top_k, db_path=catalog_db
        )

        print(f"Lecture: {lec_id}")
        for idx, prob in enumerate(problems):
            ids = [c["problem_id"] for c in candidates_by_ref.get(f"p{idx}", [])]
            expected = (labels.get((lec_id, idx)) or {}).get("expected")
            if expected is None:
                uncataloged += 1
                status = "[NO CATALOG ANSWER]"
            else:
                scorable += 1
                rank = ids.index(expected) + 1 if expected in ids else None
                hits += rank is not None
                status = f"[HIT @ {rank}]" if rank else "[MISS]"
            desc = " ".join((prob.get("description") or "").split())[:90]
            print(f"  p{idx} {status} {desc}")
            print(f"      expected: {expected or '-'} | candidates: {', '.join(ids)}")
        print()

    print(f"Right problem among the LLM's candidates: {hits}/{scorable} "
          f"({uncataloged} problems have no catalog answer)")
    return {"scorable": scorable, "hits": hits, "uncataloged": uncataloged, "top_k": top_k}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--lectures-db", type=Path, default=DB_PATH,
                        help="SQLite DB holding processed lectures (read-only)")
    parser.add_argument("--top-k", type=int, default=PER_PROBLEM_TOP_K)
    args = parser.parse_args()
    replay_candidates(args.lectures_db, args.top_k)


if __name__ == "__main__":
    main()
