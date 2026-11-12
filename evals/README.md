# Retrieval benchmark

**Question it answers:** given what the pipeline extracted about a lecture problem, does
retrieval put the correct catalog problem near the top?

Every candidate the reasoning model sees in step 3 comes from this retrieval, so if the right
problem isn't in the top 25, the LLM can't pick it.

## Running it

```bash
python evals/eval_runner.py                                   # both catalogs, all splits, all modes
python evals/eval_runner.py --catalog full --split real --mode bm25 --verbose
pytest tests/test_eval_suite.py                               # metrics, runner logic, label integrity
```

The first run builds an isolated SQLite database with embeddings for each catalog in
`evals/.cache/` (about a minute each). Later runs reuse it. The full per-query report is
written to `evals/reports/latest.json`. Both folders are git-ignored.

## What is measured

| Dimension | Options |
|---|---|
| **Retrieval mode** | `bm25`: keyword search ([bm25.py](bm25.py)). `dense`: bge-small cosine similarity. `hybrid`: the app's production scorer, 0.85 dense + 0.10 tag overlap + 0.05 title match ([match_db.py](../pipeline/match_db.py)) |
| **Query mode** (real split) | `per-problem`: one search per extracted problem. `lecture`: one search per lecture with all its problems joined, which is what [identify_problem.py](../pipeline/identify_problem.py) does today |
| **Catalog** | `baseline`: the 624 problems that existed before this eval ([catalog_baseline_ids.txt](data/catalog_baseline_ids.txt)). `full`: today's `data/problems.json` (634) |

Every mode searches the same catalog, through the same isolated database, so app data such as
LLM-added problems can't leak into the results.

**Metrics:** recall@1/5/25 shown as hit counts *and* rates, MRR, a seeded bootstrap 95% interval
for recall@5, and latency as the median of 3 warm runs per query, with model loading done
before timing starts.

## The data

| File | Contents |
|---|---|
| [`data/real_v2.jsonl`](data/real_v2.jsonl) | **Used by the runner.** 24 problems the pipeline extracted from lectures 47–52 (arrays, bit manipulation, modular arithmetic, GCD, primes). Query text copied verbatim from the pipeline output; tags limited to what the pipeline produces (none per problem, plus each lecture's topics and techniques). |
| [`data/real.jsonl`](data/real.jsonl) | Frozen v1: same queries and labels, but with per-problem tags the pipeline never produces (see Version and provenance). Kept for reference only. |
| [`data/synthetic.jsonl`](data/synthetic.jsonl) | 50 hand-written, lecture-style descriptions across two pointers, sliding window, binary search, trees, graphs and DP. 25 are *variant traps*: the catalog also contains a close sibling (Jump Game vs Jump Game II). |
| [`data/catalog_baseline_ids.txt`](data/catalog_baseline_ids.txt) | The 624 problem IDs in the catalog before eval-driven additions. |

### Labeling rules
1. `expected` is the exact problem taught, including the variant.
2. `acceptable` may only list **the same problem on another platform**. Sibling variants are
   never acceptable, otherwise a variant trap can't fail. Scoring is strict by default, and
   every `acceptable` list is currently empty.
3. If no catalog entry matches, `expected` is `null` and the problem counts toward coverage,
   not recall.
4. Synthetic queries avoid repeating the problem's title phrase. Ordinary vocabulary an
   instructor would use anyway ("buy", "sell", "ancestor") is fine.

### Catalog additions
Ten problems were added to `data/problems.json` so real lecture problems have a correct
answer. Each was checked to exist on its platform, and its description is a plain problem
statement written from the official one, never from lecture text. Four lecture problems
still have no verified catalog entry and are reported as uncovered: pigeonhole "subarray
divisible by N", "delete one element to maximize GCD", range prime-count queries, and
smallest-prime-factor factorization queries.

### Version and provenance
**v1, frozen 2026-11-13** (git tag `evals-v1`). All labels were re-derived by Claude under the
rules above; **no human has checked them.** Four were judgment calls, all decided by Claude
at the project owner's request and recorded in each row's `judgment_call` field:

| Row | Label | Judgment call |
|---|---|---|
| `47-arrays-3/p0` | `lc-268` Missing Number | Lecture uses 1..n, LeetCode 0..n; same problem and methods |
| `50-maths-modular-arithmetic/p0` | `lc-1010` | Lecture uses a general modulus M, LeetCode fixes 60; same method |
| `51-maths-gcd/p1` | `gfg-lcm-and-gcd` | Lecture asks only for the LCM, which needs the GCD anyway |
| `51-maths-gcd/p3` | `lc-1250` Good Array | Stated differently, but both reduce to gcd(all) == 1 |

**v2 (2026-11-13, tag `evals-v2`, the current version).** v1's real rows carried per-problem
tags written by whoever built the labels; the pipeline never produces those, so v1 overstated
per-problem recall (18/20 in the top 5 vs 17/20 with realistic inputs) and understated how
much lecture-wide tags hurt. v2 keeps every query and label from v1 and only replaces the
tags: none per problem, and each lecture's own topics and techniques for lecture mode.

Never edit a released version after seeing a result. To grow the set, add a new version and
re-run every configuration on it, so results always compare like with like.

## Results (v2, strict scoring, full catalog)

Measured 2026-11-13 on an Intel Core 5 210H laptop. Latency is indicative only; other work
was running on the machine.

| Configuration | n | R@1 | R@5 (95% CI) | R@25 | MRR |
|---|---|---|---|---|---|
| real, per-problem, bm25 | 20 | 13 (65%) | 16 (80%, 60–95%) | 18 (90%) | 0.705 |
| real, per-problem, dense | 20 | 13 (65%) | 17 (85%, 65–100%) | 19 (95%) | 0.753 |
| real, per-problem, hybrid | 20 | 13 (65%) | 17 (85%, 65–100%) | 19 (95%) | 0.753 |
| real, lecture, bm25 | 20 | 5 (25%) | 13 (65%, 45–85%) | 19 (95%) | 0.414 |
| real, lecture, dense | 20 | 4 (20%) | 8 (40%, 20–60%) | 14 (70%) | 0.328 |
| real, lecture, hybrid | 20 | 5 (25%) | 8 (40%, 20–60%) | 14 (70%) | 0.342 |
| synthetic, bm25 | 50 | 8 (16%) | 20 (40%, 26–52%) | 31 (62%) | 0.275 |
| synthetic, dense | 50 | 17 (34%) | 37 (74%, 62–86%) | 46 (92%) | 0.493 |
| synthetic, hybrid | 50 | 15 (30%) | 33 (66%, 52–78%) | 45 (90%) | 0.442 |

**Catalog coverage of the real split:** baseline 10/24 (42%) → full 20/24 (83%).

**What the LLM actually sees** (`scripts/replay_candidates.py`): before, one search per lecture
with 25 candidates contained the right problem for 14/20; now, 8 candidates per problem
contain it for 18/20.

### What the numbers support
- **One search per lecture loses a lot.** With the production hybrid scorer, top-5 hits drop
  from 17/20 to 8/20, and 6 answers fall out of the top 25 entirely, so the LLM never sees
  them. The confidence intervals don't overlap. This is why the app now searches per problem.
- **Dense beats keyword search on paraphrased descriptions:** 37/50 vs 20/50 in the top 5,
  again with non-overlapping intervals.
- **On real lecture text the three modes are close** (16–17 of 20). Lecture extractions
  reuse textbook wording, so keyword search does well there.
- **Adding the lecture's topics to every problem's search hurts:** with them, per-problem
  hybrid finds the right problem within 8 candidates for 15/20; without them, 18/20.
- **The production hybrid trails plain dense on paraphrases** (33 vs 37 of 50; the intervals
  overlap, so this isn't conclusive). Its tag and title weights don't seem to help, which
  makes rank fusion of BM25 and dense the natural next experiment.

### What they don't support
- Differences of one or two queries on the real split, such as dense 17 vs bm25 16. With
  n = 20, one query is 5 points.
- Any latency comparison between modes.
