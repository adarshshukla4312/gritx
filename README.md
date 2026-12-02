<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/gritx-logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/gritx-logo-light.svg">
    <img alt="GritX" src="docs/assets/gritx-logo-light.svg" height="72">
  </picture>
</p>

<p align="center">
  <strong>Local-first DSA lecture-to-mastery engine</strong> — turns recorded video lectures into timestamp-grounded problem ladders, MCQs, and SM-2 spaced-repetition queues.
</p>

<p align="center">
  <a href="https://github.com/adarshshukla4312/gritx/actions/workflows/ci.yml">
    <img alt="CI" src="https://github.com/adarshshukla4312/gritx/actions/workflows/ci.yml/badge.svg" />
  </a>
  <img alt="Python 3.10+" src="https://img.shields.io/badge/Python-3.10%2B-0d1117?style=flat-square&logo=python&logoColor=38bdf8" />
  <img alt="Rust Chunker" src="https://img.shields.io/badge/Rust-gritx--audio-0d1117?style=flat-square&logo=rust&logoColor=f97316" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-Local_SPA-0d1117?style=flat-square&logo=fastapi&logoColor=10b981" />
  <a href="LICENSE">
    <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-0d1117?style=flat-square&logo=opensourceinitiative&logoColor=818cf8" />
  </a>
</p>

---

GritX processes a folder of recorded DSA lectures into an interactive study system. For each video it transcribes the audio **locally** across CPU and Intel iGPU, extracts covered problems and techniques with resilient LLM calls, aligns each problem to exact transcript timestamps via dynamic programming, matches against a curated catalog of **634 LeetCode/GFG problems**, and builds a practice ladder, MCQs, and an **SM-2** spaced-repetition review queue.

Transcription and dense retrieval run entirely on your local machine; only concept extraction, matching, and optional code generation call hosted LLM APIs.

---

## Pipeline Flow

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/gritx-pipeline-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/gritx-pipeline-light.svg">
    <img alt="GritX Lecture-to-Mastery Pipeline (Animated Flow)" src="docs/assets/gritx-pipeline-light.svg" width="100%">
  </picture>
</p>

## Tech Stack Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/gritx-stack-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/gritx-stack.png">
    <img alt="GritX System Tech Stack" src="docs/assets/gritx-stack.png" width="100%">
  </picture>
</p>

---

## Getting Started

### Requirements

- **Python 3.10+**
- **FFmpeg** on `PATH`
- API keys for [NVIDIA NIM](https://build.nvidia.com) and [OpenRouter](https://openrouter.ai)
- *(Optional)* **Rust toolchain** (`cargo`) to compile the faster silence-aware WAV chunker (falls back to FFmpeg segmenting automatically)

### Installation & Configuration

```bash
git clone https://github.com/adarshshukla4312/gritx.git
cd gritx
cp .env.example .env   # add your NVIDIA NIM and OpenRouter API keys
```

### Quick Start

**One-click launcher:**
- **Windows:** `start.bat`
- **Linux / macOS:** `./start.sh`

The launcher creates `.venv`, installs dependencies, runs `startup_check.py` (verifying FFmpeg, Whisper weights, API keys, and SQLite), and opens `http://localhost:8000`.

**Manual setup:**

```bash
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python startup_check.py
python api_server.py
```

**Optional Rust silence-aware chunker:**

```bash
cargo build --release --manifest-path rust/gritx-audio/Cargo.toml
```

To batch-process lectures from the CLI instead of the web UI, run [`run_pipeline.py`](run_pipeline.py).

### Environment Variables

All options are documented in [`.env.example`](.env.example):

| Variable | Purpose |
|---|---|
| `NVIDIA_STANDARD_API_KEY`, `NVIDIA_REASONING_API_KEY` | LLM concept extraction and problem matching |
| `OPENROUTER_API_KEY` | On-demand code solution generation |
| `LECTURE_DIR` | Directory containing lecture videos (also configurable in the Library UI) |
| `WHISPER_HETEROGENEOUS_MODE` | `auto`, `heterogeneous`, or `cpu_only` |
| `GRITX_HOST`, `GRITX_PORT` | Bind address (defaults to `127.0.0.1:8000`) |

---

## How Each Stage Works

| Stage | Implementation | Source |
|---|---|---|
| **Audio Chunking** | Rust binary places each cut in the lowest-energy window near zero-crossing so chunks never start mid-word. Falls back to FFmpeg segmenting if unbuilt. | [`rust/gritx-audio`](rust/gritx-audio/src/main.rs) |
| **Dual-Device Transcription** | `faster-whisper` `small` (INT8) on CPU and `OpenVINO/whisper-small-int8-ov` on Intel iGPU pull chunks from a shared queue and reassemble in order. Automatically drops to CPU-only on battery. | [`pipeline/heterogeneous.py`](pipeline/heterogeneous.py), [`pipeline/power.py`](pipeline/power.py) |
| **Concept Extraction** | Timestamped transcript → structured JSON (topics, techniques, problems, approaches, key moments) using XML-sectioned prompts. | [`pipeline/extract_concepts.py`](pipeline/extract_concepts.py), [`prompts/`](prompts/) |
| **LLM Resilience** | Detects truncated streams, resumes from the last ~1.5k chars instead of resending the transcript, repairs malformed JSON, and salvages complete array entries as a last resort. | [`pipeline/resilient_llm.py`](pipeline/resilient_llm.py) |
| **Timestamp Grounding** | Eliminates long-lecture LLM timestamp drift via monotonic dynamic programming over transcript segments, snapping boundaries to verbal cues (*"the question is"*, *"next problem"*). | [`pipeline/timestamp_aligner.py`](pipeline/timestamp_aligner.py) |
| **Hybrid Retrieval** | Dense cosine similarity over `BAAI/bge-small-en-v1.5` (384-d via FastEmbed ONNX, cached in RAM) re-ranked as `0.85·dense + 0.10·tag_overlap + 0.05·title_match`, sending the top 25 candidates to the reasoning LLM. | [`pipeline/match_db.py`](pipeline/match_db.py), [`pipeline/embedding.py`](pipeline/embedding.py) |
| **Spaced Revision** | Pattern-keyed SM-2 scheduler computing review quality from solve status, perceived difficulty, and hints used. | [`revision/sm2_scheduler.py`](revision/sm2_scheduler.py) |

### Default Models

| Purpose | Model | Execution |
|---|---|---|
| Speech-to-text | Whisper `small` INT8 (CTranslate2) + `OpenVINO/whisper-small-int8-ov` | Local (CPU + Intel iGPU) |
| Embeddings | `BAAI/bge-small-en-v1.5` via FastEmbed (ONNX) | Local |
| Concept extraction | `deepseek-ai/deepseek-v4.1-flash` | NVIDIA NIM |
| Matching, ladders, MCQs | `nvidia/nemotron-3-ultra-550b-a55b` | NVIDIA NIM |
| Code generation | `deepseek/deepseek-v4.1-flash` | OpenRouter |

---

## Measurements

Measured on a single laptop (Intel Core 5 210H, Intel iGPU, Windows 11) — treat as indicative only:

| Benchmark | Result |
|---|---|
| CPU worker threads while iGPU worker runs (same audio) | 4 threads (1 per P-core): **24.9 s** · 6: 27.6 s · 10: 30.3 s |
| Step-3 retrieval — per-lecture vs. per-extracted-problem search (20 real lecture problems) | Top-5 catalog hit: **8/20 → 17/20** · in LLM shortlist: **14/20 → 18/20** |
| Retrieval on 50 paraphrased problem descriptions (Top-5 hit rate) | BM25: **20/50 (40%)** · Dense: **37/50 (74%)** · Current hybrid: 33/50 (66%) |

Pinning the CPU worker to P-cores avoids OpenMP barrier stalls from E-cores while the iGPU is active. Full labeled benchmarks and 95% bootstrap confidence intervals live in [`evals/README.md`](evals/README.md).

---

## Development & Testing

```bash
pip install -r requirements-dev.txt
ruff check .
pytest                  # unit tests (+ Rust tests if binary is built)
pytest -m integration   # requires local transcripts and populated data/dsa_tool.db
```

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs `rustfmt`, `clippy`, `ruff`, and `pytest` on every push and pull request.

## Project Structure

```text
gritx/
├── api_server.py        # FastAPI app and REST endpoints; serves frontend/
├── config.py            # Paths, model, and hardware configuration from .env
├── pipeline/            # Transcription, extraction, DP grounding, retrieval, runner
├── revision/            # SM-2 spaced-repetition scheduler
├── db/                  # SQLite schema and data access
├── prompts/             # XML-sectioned LLM prompt templates
├── frontend/            # Vanilla JS single-page study app
├── rust/gritx-audio/    # Silence-aware WAV chunker (Cargo crate)
├── data/problems.json   # Curated 634-problem LeetCode/GFG catalog
├── evals/               # Labeled retrieval benchmark & reports
├── scripts/             # Catalog importers, benchmarks, utilities
├── docs/                # Project plan, design system, visual assets
└── tests/               # pytest test suite
```

## Roadmap & Known Limitations

- **Retrieval fusion:** Current linear hybrid trails plain dense search on paraphrased queries; Reciprocal Rank Fusion (BM25 + dense) is the next experiment.
- **Evaluation coverage:** Expand the real-lecture split beyond 6 lectures with human-verified labels and timestamp alignment error metrics.
- **Catalog review queue:** Model-suggested problems outside the 634 catalog are currently inserted directly instead of staged for review.
- **iGPU portability:** Heterogeneous Intel iGPU acceleration targets Windows; Linux and macOS default to CPU-only INT8 Whisper.

See the [original project plan](docs/PROJECT_PLAN.md) for how GritX evolved from a CLI/Streamlit MVP.

## License

Released under the [MIT License](LICENSE).
