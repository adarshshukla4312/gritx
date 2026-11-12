# GritX

GritX turns a folder of recorded DSA lectures into a study system. For each video it
transcribes the audio locally, uses LLMs to extract the problems and techniques the
instructor covered, matches each one to a catalog of 634 LeetCode/GFG problems, and
builds a practice ladder, MCQs and a spaced-repetition review queue.

Transcription and retrieval run on the local machine. Only the extraction and reasoning
steps call hosted LLM APIs.

![CI](https://github.com/adarshshukla4312/gritx/actions/workflows/ci.yml/badge.svg)

## How it works

```mermaid
flowchart LR
    V[Lecture video] --> A[FFmpeg audio extract]
    A --> C[Rust silence-aware chunker]
    C --> T{{Heterogeneous Whisper<br/>CPU CTranslate2 INT8 + iGPU OpenVINO INT8}}
    T --> S[Timestamped transcript]
    S --> E[LLM concept extraction]
    E --> G[Timestamp grounding<br/>monotonic DP over segments]
    G --> R[Hybrid retrieval<br/>bge-small + tag overlap + title match]
    R --> M[LLM matching, concept ladder, MCQs]
    M --> DB[(SQLite)]
    DB --> UI[FastAPI + SPA: library, practice, SM-2 reviews]
```

| Stage | Implementation | Code |
|---|---|---|
| Chunking | Rust binary places each cut in the lowest-energy block within a search window around the target length, at the sample nearest zero, so chunks don't start mid-word. Falls back to FFmpeg segmenting if not built. | [`rust/gritx-audio`](rust/gritx-audio/src/main.rs) |
| Transcription | faster-whisper `small` (INT8) on CPU and an OpenVINO INT8 Whisper on the Intel iGPU pull chunks from one shared queue; results are reassembled in order. On battery it drops to CPU-only. | [`pipeline/heterogeneous.py`](pipeline/heterogeneous.py), [`pipeline/power.py`](pipeline/power.py) |
| Extraction | Timestamped transcript → structured JSON (topics, techniques, problems, approaches, key moments) with XML-sectioned prompts. | [`pipeline/extract_concepts.py`](pipeline/extract_concepts.py), [`prompts/`](prompts/) |
| LLM resilience | Detects truncated streams, asks the model to continue from the last ~1.5k characters instead of resending the transcript, repairs malformed JSON, and salvages complete array items as a last resort. | [`pipeline/resilient_llm.py`](pipeline/resilient_llm.py) |
| Timestamp grounding | LLM timestamps drift on long lectures. Each extracted problem is aligned to transcript segments with a monotonic DP so problems stay in order, then boundaries snap to verbal cues ("the question is", "next problem"). | [`pipeline/timestamp_aligner.py`](pipeline/timestamp_aligner.py) |
| Retrieval | Dense cosine similarity over BAAI/bge-small-en-v1.5 embeddings (384-d, cached in RAM), re-ranked as 0.85·dense + 0.10·tag overlap (Szymkiewicz–Simpson) + 0.05·exact title mention. Lexical fallback if embeddings are unavailable. The top 25 candidates go to the reasoning model. | [`pipeline/match_db.py`](pipeline/match_db.py), [`pipeline/embedding.py`](pipeline/embedding.py) |
| Revision | SM-2 scheduler keyed by pattern; quality is derived from solved / difficulty felt / hint used. | [`revision/sm2_scheduler.py`](revision/sm2_scheduler.py) |

### Models

| Purpose | Default | Provider |
|---|---|---|
| Speech-to-text | Whisper small INT8 (CTranslate2) and `OpenVINO/whisper-small-int8-ov` | local |
| Embeddings | BAAI/bge-small-en-v1.5 via FastEmbed (ONNX) | local |
| Concept extraction | `deepseek-ai/deepseek-v4.1-flash` | NVIDIA NIM |
| Matching, ladders, MCQs | `nvidia/nemotron-3-ultra-550b-a55b` | NVIDIA NIM |
| Code generation | `deepseek/deepseek-v4.1-flash` | OpenRouter |

## Measurements

These were measured on one laptop (Intel Core 5 210H, Intel iGPU, Windows 11). Treat them as
indicative only.

| What | Result |
|---|---|
| CPU worker threads while the iGPU worker runs (same audio) | 4 threads (one per P-core): **24.9 s** · 6: 27.6 s · 10: 30.3 s |
| Retrieval: one search per lecture (current app) vs one per problem, 20 real lecture problems, hybrid | top-5 hit rate **10/20 (50%) → 18/20 (90%)** |
| Retrieval on 50 paraphrased problem descriptions, top-5 hit rate | keyword (BM25) **20/50 (40%)** · dense **37/50 (74%)** · current hybrid 33/50 (66%) |

Using more threads made it slower: the E-cores hold up OpenMP barrier sync while the iGPU
worker is busy, so the CPU worker is pinned to the P-core count by default.

Retrieval numbers come from the labeled benchmark in [`evals/`](evals/README.md), scored
strictly against the 634-problem catalog. The sets are small, so the eval README reports
95% confidence intervals next to every number.

## Getting started

Requirements: Python 3.10+, FFmpeg on `PATH`, and API keys for
[NVIDIA NIM](https://build.nvidia.com) and [OpenRouter](https://openrouter.ai).
Rust is optional and only needed for the faster chunker.

```bash
git clone https://github.com/adarshshukla4312/gritx.git
cd gritx
cp .env.example .env        # then fill in your API keys
```

**Windows:** run `start.bat`. **Linux/macOS:** run `./start.sh`.

The launcher creates `.venv`, installs dependencies, runs a preflight check (FFmpeg,
Whisper weights, API keys, database) and opens http://localhost:8000.

To run it manually:

```bash
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python startup_check.py
python api_server.py
```

To build the optional Rust chunker:

```bash
cargo build --release --manifest-path rust/gritx-audio/Cargo.toml
```

To process lectures from the command line instead of the UI, use
[`run_pipeline.py`](run_pipeline.py).

### Configuration

Every option lives in [`.env.example`](.env.example). The main ones:

| Variable | Purpose |
|---|---|
| `NVIDIA_STANDARD_API_KEY`, `NVIDIA_REASONING_API_KEY` | LLM extraction and reasoning |
| `OPENROUTER_API_KEY` | On-demand code generation |
| `LECTURE_DIR` | Folder with your videos (can also be changed in the Library tab) |
| `WHISPER_HETEROGENEOUS_MODE` | `auto`, `heterogeneous`, or `cpu_only` |
| `GRITX_HOST`, `GRITX_PORT` | Bind address (defaults to `127.0.0.1:8000`) |

## Development

```bash
pip install -r requirements-dev.txt
ruff check .
pytest                    # unit tests; Rust tests run if the binary is built
pytest -m integration     # needs local transcripts and a populated data/dsa_tool.db
```

CI runs rustfmt, clippy, ruff and pytest on every push and pull request.

```
api_server.py        FastAPI app and REST endpoints; serves frontend/
config.py            Paths, model and hardware configuration from .env
pipeline/            Transcription, extraction, grounding, retrieval, job runner
revision/            SM-2 spaced-repetition scheduler
db/                  SQLite schema and data access
prompts/             LLM prompt templates
frontend/            Vanilla JS single-page app
rust/gritx-audio/    Silence-aware WAV chunker
data/problems.json   Curated problem catalog (634 problems)
evals/               Labeled retrieval benchmark (see evals/README.md)
scripts/             Catalog importers, benchmarks, icon generation
docs/                Original project plan and UI design system
tests/               pytest suite
```

## Roadmap and known limitations

- **Retrieval:** the app still searches once per lecture; the benchmark shows one search
  per problem is much better. The hybrid scorer also trails plain dense search on
  paraphrased queries, so rank fusion (BM25 + dense) is the next experiment.
- **Evaluation:** grow the real split beyond 6 lectures, have a human check the labels,
  and measure timestamp error before and after alignment.
- LLM matches are tied to extracted problems by list position. They should be tied by an
  explicit ID.
- Problems the model suggests that aren't in the catalog are inserted straight into it.
  They should go to a review queue.
- Hardware detection and the iGPU path target Windows with Intel graphics. Other platforms
  run CPU-only.

The [original project plan](docs/PROJECT_PLAN.md) shows where this started: a CLI and
Streamlit MVP, with embedding search deferred to v2.
