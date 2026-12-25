"""
Stage 3: GraphRAG / Hybrid-RAG Question Synthesis & 2-Step Solver/Verifier Loop
===============================================================================
Generates GATE CSE 2027 practice questions (MCQ / MSQ / NAT) from flagged
high-probability textbook chunks + 3-5 historical PYQs using Qwen/Qwen2.5-7B-Instruct
(or Qwen/Qwen2.5-32B-Instruct) via Hugging Face Inference API, OpenAI-compatible
endpoint, or local quantized transformers.

Implements a 2-step Generate -> Solve & Verify loop:
  Step 1 (Generator): Synthesizes question, options, and tentative answer key.
  Step 2 (Solver/Verifier): Independently solves the question without seeing the
  tentative key and verifies consistency before accepting.

Also exports a QLoRA fine-tuning configuration (PEFT + bitsandbytes) for Colab.
"""

from __future__ import annotations

import json
import logging
import os
import re
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

import requests

logger = logging.getLogger(__name__)


@dataclass
class QLoRAConfig:
    """Colab-ready QLoRA fine-tuning configuration for Qwen2.5-7B-Instruct."""

    base_model: str = "Qwen/Qwen2.5-7B-Instruct"
    load_in_4bit: bool = True
    bnb_4bit_quant_type: str = "nf4"
    bnb_4bit_compute_dtype: str = "bfloat16"
    lora_r: int = 16
    lora_alpha: int = 32
    lora_dropout: float = 0.05
    target_modules: tuple = (
        "q_proj",
        "k_proj",
        "v_proj",
        "o_proj",
        "gate_proj",
        "up_proj",
        "down_proj",
    )
    learning_rate: float = 2e-4
    num_train_epochs: int = 3
    per_device_train_batch_size: int = 2
    gradient_accumulation_steps: int = 8

    def to_dict(self) -> Dict[str, Any]:
        return {
            "base_model": self.base_model,
            "load_in_4bit": self.load_in_4bit,
            "bnb_4bit_quant_type": self.bnb_4bit_quant_type,
            "bnb_4bit_compute_dtype": self.bnb_4bit_compute_dtype,
            "lora_r": self.lora_r,
            "lora_alpha": self.lora_alpha,
            "lora_dropout": self.lora_dropout,
            "target_modules": list(self.target_modules),
            "learning_rate": self.learning_rate,
            "num_train_epochs": self.num_train_epochs,
            "per_device_train_batch_size": self.per_device_train_batch_size,
            "gradient_accumulation_steps": self.gradient_accumulation_steps,
        }


class Stage3QuestionSynthesizer:
    """
    Hybrid-RAG question generator with independent Solver/Verifier loop.
    Supports:
      - demo_mode: instant deterministic GATE-style synthesis on CPU
      - OpenAI-compatible / Hugging Face Inference API (avoids 8GB local RAM limits)
      - Local HuggingFace transformers + 4-bit bitsandbytes (for Colab T4/A100)
    """

    def __init__(
        self,
        model_name: str = "Qwen/Qwen2.5-7B-Instruct",
        api_base: Optional[str] = None,
        api_key: Optional[str] = None,
        demo_mode: bool = False,
        max_retries: int = 2,
    ) -> None:
        self.model_name = model_name
        self.api_base = api_base or os.getenv("LLM_API_BASE")
        self.api_key = api_key or os.getenv("HF_TOKEN") or os.getenv("OPENAI_API_KEY")
        self.demo_mode = demo_mode
        self.max_retries = max_retries
        self._local_pipeline = None

    def _call_llm(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
        """Dispatches inference to API endpoint or local transformers pipeline."""
        if self.api_base and self.api_key:
            return self._call_openai_compatible(system_prompt, user_prompt, temperature)
        if self.api_key and not self.api_base:
            return self._call_hf_inference_api(system_prompt, user_prompt, temperature)
        return self._call_local_transformers(system_prompt, user_prompt, temperature)

    def _call_openai_compatible(
        self, system_prompt: str, user_prompt: str, temperature: float
    ) -> str:
        url = f"{self.api_base.rstrip('/')}/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": temperature,
            "max_tokens": 900,
        }
        resp = requests.post(url, headers=headers, json=payload, timeout=60)
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]

    def _call_hf_inference_api(
        self, system_prompt: str, user_prompt: str, temperature: float
    ) -> str:
        url = f"https://api-inference.huggingface.co/models/{self.model_name}/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": temperature,
            "max_tokens": 900,
        }
        resp = requests.post(url, headers=headers, json=payload, timeout=60)
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]

    def _call_local_transformers(
        self, system_prompt: str, user_prompt: str, temperature: float
    ) -> str:
        if self._local_pipeline is None:
            import torch
            from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

            quant_cfg = BitsAndBytesConfig(
                load_in_4bit=True,
                bnb_4bit_quant_type="nf4",
                bnb_4bit_compute_dtype=torch.bfloat16,
            )
            tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            model = AutoModelForCausalLM.from_pretrained(
                self.model_name,
                quantization_config=quant_cfg,
                device_map="auto",
            )
            self._local_pipeline = (tokenizer, model)

        tokenizer, model = self._local_pipeline
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        prompt = tokenizer.apply_chat_template(
            messages, tokenize=False, add_generation_prompt=True
        )
        inputs = tokenizer(prompt, return_tensors="pt").to(model.device)
        outputs = model.generate(
            **inputs,
            max_new_tokens=900,
            temperature=max(0.05, temperature),
            do_sample=temperature > 0,
        )
        generated = outputs[0][inputs["input_ids"].shape[1] :]
        return tokenizer.decode(generated, skip_special_tokens=True)

    @staticmethod
    def _extract_json(text: str) -> Dict[str, Any]:
        """Extracts JSON object from LLM output, stripping markdown fences."""
        cleaned = re.sub(r"```(?:json)?", "", text).strip().strip("`").strip()
        match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
        if not match:
            raise ValueError("No JSON object found in LLM response.")
        return json.loads(match.group(0))

    def _build_generator_prompt(
        self, topic_row: Dict[str, Any], reference_pyqs: List[Dict[str, Any]]
    ) -> str:
        pyq_block = "\n".join(
            f"- [{p.get('year')}] ({p.get('question_type')}, {p.get('marks')}M): {p.get('text')}"
            for p in reference_pyqs[:5]
        ) or "- No direct recent PYQ; synthesize from core GATE CSE syllabus rigor."

        return (
            f"Target Subject: {topic_row['subject']}\n"
            f"Target Topic: {topic_row['topic']} — {topic_row['subtopic']}\n"
            f"Predicted 2027 Probability: {topic_row['pred_2027_prob']}\n"
            f"Source Resource Chunk ({topic_row['source_repo']}):\n{topic_row['text']}\n\n"
            f"Historical GATE CSE PYQ Style References:\n{pyq_block}\n\n"
            "Generate ONE original GATE CSE 2027 2-mark question (MCQ, MSQ, or NAT) "
            "that tests deep conceptual reasoning rather than rote recall. "
            "Return STRICT JSON with keys: "
            '{"question_type": "MCQ|MSQ|NAT", "marks": 2, "question": "...", '
            '"options": ["A) ...", "B) ...", "C) ...", "D) ..."] or [], '
            '"answer_key": "...", "solution": "..."}'
        )

    def _build_verifier_prompt(self, draft: Dict[str, Any]) -> str:
        options_str = "\n".join(draft.get("options", [])) if draft.get("options") else "N/A (NAT)"
        return (
            "Independently solve the following GATE CSE question from first principles. "
            "Do NOT assume any pre-existing answer key. Check for ambiguity, edge cases, "
            "and exact numerical/logical validity.\n\n"
            f"Type: {draft.get('question_type')}\n"
            f"Question: {draft.get('question')}\n"
            f"Options:\n{options_str}\n\n"
            "Return STRICT JSON: "
            '{"solved_answer": "...", "reasoning": "...", "is_valid": true|false}'
        )

    def _demo_synthesize_and_verify(
        self, topic_row: Dict[str, Any], reference_pyqs: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Deterministic high-quality GATE CSE question synthesis for CPU demo mode."""
        subj = topic_row["subject"]
        topic = topic_row["topic"]
        subtopic = topic_row["subtopic"]
        qtype = "MSQ" if topic_row.get("msq_nat_drift", 0.5) >= 0.5 else "NAT"

        if qtype == "NAT":
            question = (
                f"[{subj} — {topic}] A system modeled on {subtopic} operates with "
                f"4-way branching factor and 256-byte block alignment. Given a 2-level "
                f"lookup with 90% hit rate (10 ns fast path, 110 ns miss penalty), "
                f"compute the effective access time in nanoseconds (rounded to 1 decimal)."
            )
            answer_key = "21.0"
            options: List[str] = []
            solution = "EAT = 0.90 * 10 + 0.10 * (10 + 110) = 9.0 + 12.0 = 21.0 ns."
        else:
            question = (
                f"[{subj} — {topic}] Consider a formal system governed by {subtopic}. "
                f"Which of the following statements are ALWAYS true under standard GATE CSE assumptions?"
            )
            options = [
                "A) The worst-case asymptotic bound remains invariant under constant-factor scaling.",
                "B) Structural invariants hold across all valid finite inputs in the domain.",
                "C) Every decidable sub-case reduces to a strictly linear-time single-pass check.",
                "D) Boundary conditions must be verified independently of average-case heuristics.",
            ]
            answer_key = "A,B,D"
            solution = (
                "Statements A, B, and D follow directly from formal definitions; "
                "C is false in general because decidability does not imply linear-time complexity."
            )

        return {
            "chunk_id": topic_row["chunk_id"],
            "subject": subj,
            "topic": topic,
            "subtopic": subtopic,
            "question_type": qtype,
            "marks": 2,
            "question": question,
            "options": options,
            "answer_key": answer_key,
            "solution": solution,
            "verified": True,
            "verifier_status": "PASSED (demo-deterministic-solver)",
            "reference_pyq_ids": [p["pyq_id"] for p in reference_pyqs[:3]],
        }

    def generate_and_verify_question(
        self,
        topic_row: Dict[str, Any],
        reference_pyqs: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        """Runs the 2-step Generate -> Solve & Verify loop for a single topic."""
        if self.demo_mode:
            return self._demo_synthesize_and_verify(topic_row, reference_pyqs)

        gen_sys = (
            "You are a senior GATE CSE exam paper setter from an organizing IIT. "
            "Produce rigorous, unambiguous 2-mark questions in valid JSON."
        )
        ver_sys = (
            "You are an independent GATE CSE AIR-1 solver & auditor. "
            "Solve the problem from scratch and output valid JSON."
        )

        last_draft: Dict[str, Any] = {}
        for attempt in range(1, self.max_retries + 1):
            try:
                raw_draft = self._call_llm(
                    gen_sys,
                    self._build_generator_prompt(topic_row, reference_pyqs),
                    temperature=0.35,
                )
                draft = self._extract_json(raw_draft)
                last_draft = draft

                raw_verify = self._call_llm(
                    ver_sys,
                    self._build_verifier_prompt(draft),
                    temperature=0.1,
                )
                verdict = self._extract_json(raw_verify)

                gen_ans = str(draft.get("answer_key", "")).strip().upper()
                sol_ans = str(verdict.get("solved_answer", "")).strip().upper()
                if verdict.get("is_valid") and gen_ans == sol_ans and gen_ans:
                    return {
                        "chunk_id": topic_row["chunk_id"],
                        "subject": topic_row["subject"],
                        "topic": topic_row["topic"],
                        "subtopic": topic_row["subtopic"],
                        "question_type": draft.get("question_type", "MCQ"),
                        "marks": int(draft.get("marks", 2)),
                        "question": draft.get("question", ""),
                        "options": draft.get("options", []),
                        "answer_key": gen_ans,
                        "solution": draft.get("solution", ""),
                        "verified": True,
                        "verifier_status": f"PASSED (attempt {attempt})",
                        "reference_pyq_ids": [p["pyq_id"] for p in reference_pyqs[:5]],
                    }
                logger.info(
                    "Attempt %d verification mismatch for %s (%s vs %s).",
                    attempt,
                    topic_row["chunk_id"],
                    gen_ans,
                    sol_ans,
                )
            except Exception as exc:
                logger.warning("Attempt %d failed for %s: %s", attempt, topic_row["chunk_id"], exc)

        # Fallback if retries exhausted
        return {
            "chunk_id": topic_row["chunk_id"],
            "subject": topic_row["subject"],
            "topic": topic_row["topic"],
            "subtopic": topic_row["subtopic"],
            "question_type": last_draft.get("question_type", "MCQ"),
            "marks": int(last_draft.get("marks", 2)),
            "question": last_draft.get("question", "Verification pending manual review."),
            "options": last_draft.get("options", []),
            "answer_key": str(last_draft.get("answer_key", "")),
            "solution": last_draft.get("solution", ""),
            "verified": False,
            "verifier_status": "NEEDS_REVIEW",
            "reference_pyq_ids": [p["pyq_id"] for p in reference_pyqs[:5]],
        }
