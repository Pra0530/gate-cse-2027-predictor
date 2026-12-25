"""
End-to-End 4-Stage ML/RAG Orchestrator for GATE CSE 2027 Prediction
====================================================================
Usage:
  python ml_pipeline/run_pipeline.py --mode demo --output ml_pipeline/output/gateData.json
  python ml_pipeline/run_pipeline.py --mode full --use-bertopic --top-n-questions 6
"""

from __future__ import annotations

import argparse
import json
import logging
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

# Allow running either as `python ml_pipeline/run_pipeline.py` or module
CURRENT_DIR = Path(__file__).resolve().parent
if str(CURRENT_DIR) not in sys.path:
    sys.path.insert(0, str(CURRENT_DIR))

from stage1_alignment import (
    GITHUB_RESOURCE_REPOS,
    Stage1Aligner,
    get_sample_gate_corpus,
)
from stage2_recurrence import Stage2RecurrenceModel
from stage3_generate_verify import QLoRAConfig, Stage3QuestionSynthesizer

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("gate_2027_pipeline")


def export_gate_data_json(
    predictions_df,
    generated_questions: List[Dict[str, Any]],
    latent_topics: Dict[str, Any],
    years: List[int],
    mode: str,
    embedding_model: str,
    reranker_model: str,
    llm_model: str,
    output_path: Path,
) -> Dict[str, Any]:
    """Formats pipeline outputs into JSON compatible with `src/data/gateData.ts`."""
    subject_summary: List[Dict[str, Any]] = []
    for subj, grp in predictions_df.groupby("subject"):
        subject_summary.append(
            {
                "subject": str(subj),
                "topicCount": int(len(grp)),
                "avg2027Probability": round(float(grp["pred_2027_prob"].mean()), 4),
                "max2027Probability": round(float(grp["pred_2027_prob"].max()), 4),
                "gapCount": int(grp["is_high_centrality_gap"].sum()),
                "total10yHits": int(grp["total_10y_hits"].sum()),
            }
        )
    subject_summary.sort(key=lambda x: x["avg2027Probability"], reverse=True)

    topic_predictions: List[Dict[str, Any]] = []
    for _, row in predictions_df.iterrows():
        topic_predictions.append(
            {
                "id": row["chunk_id"],
                "subject": row["subject"],
                "topic": row["topic"],
                "subtopic": row["subtopic"],
                "sourceRepo": row["source_repo"],
                "centrality": float(row["centrality"]),
                "total10yHits": int(row["total_10y_hits"]),
                "isHighCentralityGap": bool(row["is_high_centrality_gap"]),
                "appearanceVector": [int(v) for v in row["appearance_vector"]],
                "features": {
                    "recency": float(row["recency"]),
                    "freq3y": float(row["freq_3y"]),
                    "freq5y": float(row["freq_5y"]),
                    "freq10y": float(row["freq_10y"]),
                    "periodicityScore": float(row["periodicity_score"]),
                    "resourceDensity": float(row["resource_density"]),
                    "msqNatDrift": float(row["msq_nat_drift"]),
                    "organizingIitWeight": float(row["organizing_iit_weight"]),
                    "hazardScore": round(float(row["hazard_score"]), 4),
                },
                "pred2027Prob": float(row["pred_2027_prob"]),
                "priorityTier": str(row["priority_tier"]),
            }
        )

    payload: Dict[str, Any] = {
        "metadata": {
            "targetExam": "GATE CSE 2027",
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "mode": mode,
            "yearsWindow": years,
            "models": {
                "embedding": embedding_model,
                "reranker": reranker_model,
                "survival": "lifelines.CoxPHFitter + WeibullAFTFitter",
                "classifier": "lightgbm.LGBMClassifier",
                "generatorVerifier": llm_model,
                "qloraConfig": QLoRAConfig().to_dict(),
            },
        },
        "resourceSources": GITHUB_RESOURCE_REPOS,
        "latentTopics": latent_topics,
        "subjectSummary": subject_summary,
        "topicPredictions": topic_predictions,
        "generatedQuestions": generated_questions,
        "pipelineMetrics": {
            "totalChunksAnalyzed": int(len(predictions_df)),
            "highCentralityGaps": int(predictions_df["is_high_centrality_gap"].sum()),
            "criticalTierTopics": int((predictions_df["priority_tier"] == "Critical").sum()),
            "verifiedQuestionsCount": int(sum(1 for q in generated_questions if q.get("verified"))),
            "totalQuestionsGenerated": int(len(generated_questions)),
        },
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def run_pipeline(args: argparse.Namespace) -> Dict[str, Any]:
    demo_mode = args.mode == "demo"
    logger.info("Starting GATE CSE 2027 4-Stage Pipeline in '%s' mode.", args.mode)

    # Stage 0/1: Corpus Ingestion & Semantic Alignment
    chunks, pyqs = get_sample_gate_corpus()
    aligner = Stage1Aligner(
        embedding_model=args.embedding_model,
        reranker_model=args.reranker_model,
        demo_mode=demo_mode,
    )
    stage1_out = aligner.align_resources_to_pyqs(chunks, pyqs, top_k=args.top_k)
    latent_topics = (
        aligner.discover_latent_subtopics(chunks, embeddings=stage1_out["chunk_embeddings"])
        if args.use_bertopic or demo_mode
        else {"method": "skipped", "num_topics": 0, "topic_labels": [], "topic_names": {}}
    )
    logger.info(
        "Stage 1 complete: %d chunks aligned against %d PYQs (%d high-centrality gaps).",
        len(chunks),
        len(pyqs),
        int(stage1_out["alignment_df"]["is_high_centrality_gap"].sum()),
    )

    # Stage 2: Longitudinal Feature Engineering + CoxPH/WeibullAFT -> LightGBM Stacking
    recurrence_model = Stage2RecurrenceModel(demo_mode=demo_mode)
    predictions_df = recurrence_model.fit_and_predict(
        stage1_out["alignment_df"],
        years=stage1_out["years"],
        matched_pyq_map=stage1_out["matched_pyq_map"],
    )
    logger.info("Stage 2 complete: Year-11 (2027) probabilities computed.")

    # Stage 3: Hybrid-RAG Question Synthesis + 2-Step Generate -> Solve & Verify
    synthesizer = Stage3QuestionSynthesizer(
        model_name=args.llm_model,
        api_base=args.api_base,
        api_key=args.hf_token,
        demo_mode=demo_mode,
    )
    top_candidates = predictions_df.head(args.top_n_questions).to_dict(orient="records")
    generated_questions: List[Dict[str, Any]] = []
    for row in top_candidates:
        ref_pyqs = stage1_out["matched_pyq_map"].get(row["chunk_id"], [])
        q_item = synthesizer.generate_and_verify_question(row, ref_pyqs)
        generated_questions.append(q_item)
    logger.info(
        "Stage 3 complete: %d/%d generated questions passed Solver/Verifier.",
        sum(1 for q in generated_questions if q.get("verified")),
        len(generated_questions),
    )

    # Stage 4: Export JSON for Next.js frontend (`src/data/gateData.ts`)
    output_path = Path(args.output)
    payload = export_gate_data_json(
        predictions_df=predictions_df,
        generated_questions=generated_questions,
        latent_topics=latent_topics,
        years=stage1_out["years"],
        mode=args.mode,
        embedding_model="demo-hash-128d" if demo_mode else aligner.embedding_model_name,
        reranker_model="demo-lexical-overlap" if demo_mode else aligner.reranker_model_name,
        llm_model="demo-deterministic-solver" if demo_mode else args.llm_model,
        output_path=output_path,
    )
    logger.info("Pipeline output written to %s", output_path)
    return payload


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="GATE CSE 2027 4-Stage ML/RAG Topic & Question Prediction Pipeline"
    )
    parser.add_argument(
        "--mode",
        choices=["demo", "full"],
        default="demo",
        help="'demo' runs fast lightweight CPU simulation; 'full' runs BGE+FAISS+Lifelines+LightGBM+Qwen2.5.",
    )
    parser.add_argument(
        "--output",
        default="ml_pipeline/output/gateData.json",
        help="Path to write JSON compatible with src/data/gateData.ts.",
    )
    parser.add_argument("--embedding-model", default="BAAI/bge-m3")
    parser.add_argument("--reranker-model", default="BAAI/bge-reranker-v2-m3")
    parser.add_argument("--llm-model", default="Qwen/Qwen2.5-7B-Instruct")
    parser.add_argument("--api-base", default=None, help="Optional OpenAI-compatible endpoint.")
    parser.add_argument("--hf-token", default=None, help="Optional HuggingFace/OpenAI token.")
    parser.add_argument("--top-k", type=int, default=8, help="FAISS top-k candidates per PYQ.")
    parser.add_argument(
        "--top-n-questions",
        type=int,
        default=5,
        help="Number of top-ranked topics for Stage 3 question synthesis.",
    )
    parser.add_argument(
        "--use-bertopic",
        action="store_true",
        help="Enable BERTopic latent sub-topic discovery in full mode.",
    )
    return parser.parse_args()


if __name__ == "__main__":
    run_pipeline(parse_args())
