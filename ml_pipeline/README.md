# GATE CSE 2027 — 4-Stage ML/RAG Topic & Question Prediction Pipeline

This directory contains the end-to-end 4-stage ML/RAG pipeline that powers GATE CSE 2027 topic recurrence forecasting and verified practice question synthesis.

## Architecture Overview

1. **Stage 1 — Semantic Alignment & Gap Detection (`stage1_alignment.py`)**
   - **Corpus Ingestion**: Aligns chunked study notes/textbooks (referencing `Priyanshuu-2109/GATE-CSE-notes`, `GATEOverflow/GO-PDFs`, `Aparnaraha/Gate2027`, `gadepall/GATE`) against 10 years of GATE CSE PYQs (2017–2026).
   - **Upgraded Retrieval**: Dense bi-encoder embeddings via **`BAAI/bge-m3`** (with `BAAI/bge-base-en-v1.5` fallback), indexed with **`FAISS IndexFlatIP`**, and reranked with **`BAAI/bge-reranker-v2-m3`** (`cross-encoder/ms-marco-MiniLM-L-6-v2` fallback).
   - **10-Year Matrix & Gap Flagging**: Builds a `[1, 0, 0, 1, ...]` binary appearance matrix per resource chunk and flags unasked/under-asked high-centrality syllabus gaps.
   - **Latent Topic Discovery**: Optional **`BERTopic`** (`UMAP` + `HDBSCAN`) clustering over resource chunks.

2. **Stage 2 — Longitudinal Feature Engineering & Survival-Stacked Recurrence (`stage2_recurrence.py`)**
   - **Features**: `recency`, `freq_3y`, `freq_5y`, `freq_10y`, `periodicity_score`, `resource_density`, `msq_nat_drift`, `organizing_iit_weight`, and `centrality`.
   - **Cox + LightGBM Stacking**: Fits **`lifelines`** (`CoxPHFitter` + `WeibullAFTFitter`) to compute survival hazard scores, then stacks `hazard_score` into **`lightgbm.LGBMClassifier`** to predict Year-11 (2027) appearance probabilities.

3. **Stage 3 — Hybrid-RAG Question Synthesis & 2-Step Solver/Verifier Loop (`stage3_generate_verify.py`)**
   - Uses **`Qwen/Qwen2.5-7B-Instruct`** (or `Qwen/Qwen2.5-32B-Instruct`) via Hugging Face Inference API, any OpenAI-compatible endpoint, or local 4-bit NF4 `bitsandbytes` on Colab, plus a ready-to-use `QLoRAConfig` (`peft`).
   - **2-Step Generate → Solve & Verify**:
     1. **Generator**: Synthesizes an original 2-mark MCQ/MSQ/NAT from a flagged textbook chunk + 3–5 historical PYQs.
     2. **Solver/Verifier**: Independently solves the generated question without seeing the generator's key and rejects/retries on any mismatch.

4. **Stage 4 — Orchestration & Frontend Export (`run_pipeline.py`)**
   - Exports `gateData.json` compatible with `src/data/gateData.ts`.

---

## Quick Start

### Local CPU Demo Mode (fast, no GPU or large weights required)
```bash
python ml_pipeline/run_pipeline.py --mode demo --output ml_pipeline/output/gateData.json
```

### Full Pipeline Mode (local GPU / API or Google Colab)
```bash
pip install -r ml_pipeline/requirements.txt
python ml_pipeline/run_pipeline.py \
  --mode full \
  --use-bertopic \
  --top-n-questions 6 \
  --output ml_pipeline/output/gateData.json
```

### Running on Google Colab (T4 / A100)
Upload or open [`GATE_2027_Colab_Pipeline.ipynb`](./GATE_2027_Colab_Pipeline.ipynb) in Google Colab with GPU acceleration enabled and run all cells to generate and download `gateData.json`.
