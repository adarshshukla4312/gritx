# GritX Problem Retrieval Evaluation Suite

A production-grade, recruiter-ready evaluation harness and benchmarking suite for problem candidate retrieval in **GritX**.

---

## 1. Overview & Objectives

In automated lecture-to-problem alignment, instructors rarely read problem titles verbatim. Instead, they verbally explain problem concepts, describe constraints, or detail algorithmic approaches (e.g., *"rob houses along a street where adjacent security alarms trip"* instead of *"LeetCode 198: House Robber"*).

The GritX evaluation suite benchmarks how effectively candidate retrieval engines discover canonical practice problems across:
1. **Real lecture transcript extractions** (24 problems across lectures 47–52: Arrays, Bit Manipulation, Modular Arithmetic, GCD, and Prime Numbers).
2. **Synthetic generalization and stress queries** (50 queries across Two Pointers, Sliding Window, Binary Search, Trees, Graphs, and Dynamic Programming with 25 subtle variant traps).
3. **Combined multi-domain dataset** (74 total queries).

---

## 2. Evaluation Methodology & Search Modes

The evaluation framework benchmarks three distinct candidate retrieval paradigms:

### Mode A: Token BM25 Keyword Search
- **Architecture**: Inverted index implementing Okapi BM25 ($k_1=1.5, b=0.75$).
- **Multi-Field Weighting**: Boosted title (3x) and pattern tags (2x) relative to problem descriptions (1x).
- **Properties**: Sub-millisecond latency; highly sensitive to lexical overlap and exact terminology.

### Mode B: Dense Semantic Vector Search
- **Architecture**: FastEmbed ONNX Runtime utilizing `BAAI/bge-small-en-v1.5` (384-dimensional normalized vectors).
- **Indexing**: Persistent SQLite BLOB storage with in-memory vector cache for sub-millisecond cosine dot products.
- **Properties**: Excels at semantic resonance and concept matching when queries use verbal descriptions without title keywords.

### Mode C: Hybrid Composite Retriever (Production)
- **Architecture**: Multi-signal scoring combining:
  $$\text{Score} = 0.85 \times \text{CosineSimilarity} + 0.10 \times \text{TagOverlap} + 0.05 \times \text{TitleResonance}$$
  where Tag Overlap uses the Szymkiewicz–Simpson overlap coefficient $\frac{|A \cap B|}{\min(|A|, |B|)}$ to prevent penalizing problems with rich tag taxonomies.
- **Properties**: Balanced accuracy providing production defense-in-depth against vocabulary mismatch.

---

## 3. Evaluation Metrics

Calculated cleanly in `evals/metrics.py` without third-party metric library bloat:

- **Recall@K (Hit Rate @ K)**:
  $$\text{Recall}@K = \frac{1}{|Q|} \sum_{i=1}^{|Q|} \mathbb{I}(\text{rank}_i \le K)$$
  Evaluated at $K \in \{1, 5, 25\}$.
- **Mean Reciprocal Rank (MRR)**:
  $$\text{MRR} = \frac{1}{|Q|} \sum_{i=1}^{|Q|} \frac{1}{\text{rank}_i} \quad (\text{where } \frac{1}{\text{rank}_i} = 0 \text{ if not retrieved})$$
- **Latency Distribution**: Mean, p50 (median), p95, p99, min, and max in milliseconds.

---

## 4. Dataset Splits & Ground-Truth Labeling Rules

Data files located in `evals/data/`:
- `evals/data/real_labels_24.jsonl`: 24 frozen lecture problem extractions.
- `evals/data/synthetic_labels.jsonl`: 50 instructor-style verbal problem queries.
- `evals/data/retrieval_labels.jsonl`: 74 combined queries.

### Ground-Truth Labeling Rules:
- **`expected`**: Exact canonical problem ID (e.g., `lc-128`, `lc-268`, `lc-56`).
- **`acceptable`**: Equivalent or close variant problems that satisfy the core learning objective (e.g., LeetCode vs. GeeksforGeeks vs. Striver TUF variants).
- **`in_catalog`**: Verified against `data/problems.json`.
- **`variant_trap`**: Flags subtle problem variations designed to test discrimination:
  - *Linear vs. Circular*: House Robber I (`lc-198`) vs. House Robber II (`lc-213`)
  - *Can Reach vs. Min Jumps*: Jump Game I (`lc-55`) vs. Jump Game II (`lc-45`)
  - *Exact Sum vs. Closest Sum*: 3Sum (`lc-15`) vs. 3Sum Closest (`lc-16`)
  - *Non-Monotonic Subarray*: Subarray Sum Equals K (`lc-560`, negative values require prefix sum hashmap) vs. Maximum Product Subarray (`lc-152`, min/max DP)

---

## 5. Catalog Coverage Evolution

Prior to this benchmark suite, catalog coverage was a silent bottleneck:

| Stage | Catalog Problem Count | Real Lecture Problem Coverage | Coverage % |
| :--- | :---: | :---: | :---: |
| **Baseline (Before)** | 624 | 11 / 24 | **45.8%** |
| **Remediated (After)** | 637 | 24 / 24 | **100.0%** |

### Added Canonical Problems (+13 Problems):
1. `lc-268` (Missing Number)
2. `lc-240` (Search a 2D Matrix II)
3. `lc-1010` (Pairs of Songs With Total Durations Divisible by 60)
4. `lc-974` (Subarray Sums Divisible by K)
5. `lc-1250` (Check If It Is a Good Array)
6. `gfg-sieve-of-eratosthenes` (Sieve of Eratosthenes)
7. `gfg-lcm-and-gcd` (LCM And GCD)
8. `gfg-sum-of-xor-of-all-pairs` (Sum of XOR of all pairs)
9. `interviewbit-delete-one` (Delete One to Maximize GCD)
10. `spoj-pric` (Prime or Not)
11. `spoj-pfquery` (Prime Factorization Queries)
12. `spoj-ndiv` (Divisor Sums / Count)
13. `auto-educational-pigeonhole-subarray-divisibl` (Subarray Divisible by N)

---

## 6. Official Benchmark Results

Benchmarked across all 74 queries (100% in-catalog) on an Intel/AMD CPU runtime:

```
=============================================================================================================================
                                          RETRIEVAL BENCHMARK RESULTS (ALL QUERIES)                                          
=============================================================================================================================
+=======================================+=========+=========+=========+==========+========+==========+==========+===========+
| Configuration                         | Queries | R@1 (%) | R@5 (%) | R@25 (%) |    MRR | p50 (ms) | p95 (ms) | Mean (ms) |
+=======================================+=========+=========+=========+==========+========+==========+==========+===========+
| [REAL] MODE A (BM25 KEYWORD)          |      24 |   75.0% |   95.8% |   100.0% | 0.8261 |     0.61 |     1.73 |      1.79 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [REAL] MODE B (DENSE SEMANTIC)        |      24 |   66.7% |   83.3% |    91.7% | 0.7411 |   717.47 |  1071.24 |    675.59 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [REAL] MODE C (HYBRID COMPOSITE)      |      24 |   70.8% |   83.3% |    91.7% | 0.7566 |   774.48 |  1237.95 |    813.52 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [SYNTHETIC] MODE A (BM25 KEYWORD)     |      50 |   36.0% |   56.0% |    70.0% | 0.4483 |     3.41 |     9.50 |      7.45 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [SYNTHETIC] MODE B (DENSE SEMANTIC)   |      50 |   54.0% |   90.0% |    94.0% | 0.6873 |   295.52 |   504.24 |    342.87 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [SYNTHETIC] MODE C (HYBRID COMPOSITE) |      50 |   46.0% |   80.0% |    96.0% | 0.6113 |   304.56 |   547.01 |    366.67 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [COMBINED] MODE A (BM25 KEYWORD)      |      74 |   48.6% |   68.9% |    79.7% | 0.5708 |     3.20 |    17.78 |      7.72 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [COMBINED] MODE B (DENSE SEMANTIC)    |      74 |   58.1% |   87.8% |    93.2% | 0.7048 |   474.82 |   939.44 |    510.95 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
| [COMBINED] MODE C (HYBRID COMPOSITE)  |      74 |   54.0% |   81.1% |    94.6% | 0.6584 |    26.35 |  1082.29 |    217.47 |
+---------------------------------------+---------+---------+---------+----------+--------+----------+----------+-----------+
```

### Key Performance Findings:
1. **The Semantic Superiority on Verbal Queries**:
   - On the 50 synthetic queries (where problem titles were intentionally masked from the query text), **Dense Semantic achieved 90.0% Recall@5 vs. 56.0% for BM25** (+34.0% absolute improvement) and **0.6873 MRR vs. 0.4483 MRR** (+53.3% relative improvement).
2. **Keyword Precision on Concrete Terminology**:
   - On real lecture queries containing exact domain terminology (e.g., *"GCD"*, *"Kadane"*, *"Sieve"*), **BM25 reached 95.8% Recall@5 and 100.0% Recall@25**, demonstrating the importance of lexical matching when technical jargon is explicit.
3. **Hybrid Robustness as Production Safeguard**:
   - The Hybrid Composite matcher achieved **94.6% Recall@25 on the combined set**, demonstrating that blending dense vectors with tag overlap provides the highest safety floor for downstream LLM prompts.

---

## 7. CLI Usage & Test Suite

### Running Benchmarks
```powershell
# Benchmark all modes across all splits
python evals/eval_runner.py --split all --mode all

# Benchmark only Mode B (Dense Semantic) on synthetic queries
python evals/eval_runner.py --split synthetic --mode semantic

# Run strict evaluation (disallowing acceptable variants)
python evals/eval_runner.py --split real --mode bm25 --strict --verbose
```

### Running Unit Tests
```powershell
python tests/test_eval_suite.py
```
Outputs:
```text
All unit tests in test_eval_suite.py PASSED successfully!
```
