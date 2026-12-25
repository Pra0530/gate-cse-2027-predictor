"""
Stage 1: Semantic Alignment, Gap Detection & Latent Topic Discovery
=================================================================
Ingests chunked GATE CSE study resources (GitHub notes/textbooks) and 10 years
of GATE CSE PYQs (2017-2026), embeds with BAAI/bge-m3 (or bge-base-en-v1.5),
indexes via FAISS IndexFlatIP, reranks top-k matches with BAAI/bge-reranker-v2-m3
(or ms-marco-MiniLM-L-6-v2), builds the 10-year binary appearance matrix, flags
unasked high-centrality gaps, and optionally discovers latent sub-topics via BERTopic.
"""

from __future__ import annotations

import logging
import math
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Sequence, Tuple

import numpy as np
import pandas as pd
import requests

logger = logging.getLogger(__name__)

GATE_YEARS: List[int] = list(range(2017, 2027))  # 10-year window: 2017..2026

GITHUB_RESOURCE_REPOS: List[Dict[str, str]] = [
    {
        "repo": "Priyanshuu-2109/GATE-CSE-notes",
        "type": "Markdown/PDF Notes",
        "url": "https://github.com/Priyanshuu-2109/GATE-CSE-notes",
    },
    {
        "repo": "GATEOverflow/GO-PDFs",
        "type": "PYQ Compendium & Solutions",
        "url": "https://github.com/GATEOverflow/GO-PDFs",
    },
    {
        "repo": "Aparnaraha/Gate2027",
        "type": "Structured Syllabus & Notes",
        "url": "https://github.com/Aparnaraha/Gate2027",
    },
    {
        "repo": "gadepall/GATE",
        "type": "Problem Sets & LaTeX Sources",
        "url": "https://github.com/gadepall/GATE",
    },
]


@dataclass
class ResourceChunk:
    """Represents a single semantic chunk from a textbook, note, or syllabus repo."""

    chunk_id: str
    subject: str
    topic: str
    subtopic: str
    source_repo: str
    text: str
    difficulty_hint: str = "Medium"
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class PYQItem:
    """Represents a historical GATE CSE Previous Year Question."""

    pyq_id: str
    year: int
    subject: str
    topic: str
    question_type: str  # MCQ | MSQ | NAT
    marks: int
    organizing_iit: str
    text: str
    answer_key: str = ""


class Stage1Aligner:
    """
    Aligns GATE CSE study resource chunks against 10 years of PYQs using
    dense bi-encoder retrieval (FAISS IndexFlatIP) + cross-encoder reranking.
    """

    def __init__(
        self,
        embedding_model: str = "BAAI/bge-m3",
        fallback_embedding_model: str = "BAAI/bge-base-en-v1.5",
        reranker_model: str = "BAAI/bge-reranker-v2-m3",
        fallback_reranker_model: str = "cross-encoder/ms-marco-MiniLM-L-6-v2",
        demo_mode: bool = False,
        device: Optional[str] = None,
    ) -> None:
        self.embedding_model_name = embedding_model
        self.fallback_embedding_model = fallback_embedding_model
        self.reranker_model_name = reranker_model
        self.fallback_reranker_model = fallback_reranker_model
        self.demo_mode = demo_mode
        self.device = device

        self._embedder = None
        self._reranker = None

    def _load_embedder(self):
        if self._embedder is not None or self.demo_mode:
            return self._embedder
        from sentence_transformers import SentenceTransformer

        for model_name in (self.embedding_model_name, self.fallback_embedding_model):
            try:
                logger.info("Loading embedding model: %s", model_name)
                self._embedder = SentenceTransformer(model_name, device=self.device)
                self.embedding_model_name = model_name
                return self._embedder
            except Exception as exc:
                logger.warning("Failed to load %s (%s). Trying fallback.", model_name, exc)
        raise RuntimeError("Unable to load any sentence-transformers embedding model.")

    def _load_reranker(self):
        if self._reranker is not None or self.demo_mode:
            return self._reranker
        from sentence_transformers import CrossEncoder

        for model_name in (self.reranker_model_name, self.fallback_reranker_model):
            try:
                logger.info("Loading cross-encoder reranker: %s", model_name)
                self._reranker = CrossEncoder(model_name, device=self.device)
                self.reranker_model_name = model_name
                return self._reranker
            except Exception as exc:
                logger.warning("Failed to load reranker %s (%s). Trying fallback.", model_name, exc)
        raise RuntimeError("Unable to load any CrossEncoder reranker model.")

    @staticmethod
    def fetch_github_repo_tree(repo: str, timeout: int = 10) -> List[str]:
        """Lists markdown/text/tex files from a public GitHub repository via API."""
        api_url = f"https://api.github.com/repos/{repo}/git/trees/HEAD?recursive=1"
        try:
            resp = requests.get(api_url, timeout=timeout)
            resp.raise_for_status()
            tree = resp.json().get("tree", [])
            return [
                item["path"]
                for item in tree
                if item.get("type") == "blob"
                and item.get("path", "").lower().endswith((".md", ".txt", ".tex"))
            ]
        except Exception as exc:
            logger.debug("GitHub API fetch skipped/failed for %s: %s", repo, exc)
            return []

    def encode_texts(self, texts: Sequence[str], batch_size: int = 32) -> np.ndarray:
        """Encodes texts into L2-normalized dense vectors."""
        if self.demo_mode:
            return self._demo_hash_embeddings(texts, dim=128)
        embedder = self._load_embedder()
        vectors = embedder.encode(
            list(texts),
            batch_size=batch_size,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        return np.asarray(vectors, dtype=np.float32)

    @staticmethod
    def _demo_hash_embeddings(texts: Sequence[str], dim: int = 128) -> np.ndarray:
        """Deterministic lightweight bag-of-ngrams projection for CPU demo mode."""
        mat = np.zeros((len(texts), dim), dtype=np.float32)
        for idx, text in enumerate(texts):
            tokens = text.lower().split()
            for tok in tokens:
                bucket = hash(tok) % dim
                mat[idx, bucket] += 1.0
            # Add character trigrams for soft lexical similarity
            clean = text.lower()
            for i in range(max(0, len(clean) - 2)):
                tri = clean[i : i + 3]
                mat[idx, hash(tri) % dim] += 0.25
        norms = np.linalg.norm(mat, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        return mat / norms

    def rerank_pairs(self, query: str, candidates: Sequence[str]) -> np.ndarray:
        """Scores (query, candidate) pairs with Cross-Encoder or demo lexical overlap."""
        if not candidates:
            return np.array([], dtype=np.float32)
        if self.demo_mode:
            q_set = set(query.lower().split())
            scores = []
            for cand in candidates:
                c_set = set(cand.lower().split())
                overlap = len(q_set & c_set)
                union = max(1, len(q_set | c_set))
                scores.append(overlap / math.sqrt(union))
            return np.asarray(scores, dtype=np.float32)

        reranker = self._load_reranker()
        pairs = [(query, cand) for cand in candidates]
        scores = reranker.predict(pairs, show_progress_bar=False)
        return np.asarray(scores, dtype=np.float32)

    def build_faiss_index(self, embeddings: np.ndarray):
        """Builds a FAISS IndexFlatIP (cosine similarity on L2-normalized vectors)."""
        try:
            import faiss

            dim = embeddings.shape[1]
            index = faiss.IndexFlatIP(dim)
            index.add(np.ascontiguousarray(embeddings, dtype=np.float32))
            return index
        except ImportError:
            logger.warning("faiss-cpu not installed; using NumPy exact IP fallback.")
            return None

    def search_index(
        self,
        index: Any,
        corpus_embeddings: np.ndarray,
        query_embeddings: np.ndarray,
        top_k: int = 8,
    ) -> Tuple[np.ndarray, np.ndarray]:
        """Searches FAISS index or NumPy fallback for top-k inner products."""
        k = min(top_k, corpus_embeddings.shape[0])
        if index is not None:
            scores, indices = index.search(
                np.ascontiguousarray(query_embeddings, dtype=np.float32), k
            )
            return scores, indices
        sim_matrix = query_embeddings @ corpus_embeddings.T
        indices = np.argsort(-sim_matrix, axis=1)[:, :k]
        scores = np.take_along_axis(sim_matrix, indices, axis=1)
        return scores, indices

    def align_resources_to_pyqs(
        self,
        chunks: List[ResourceChunk],
        pyqs: List[PYQItem],
        top_k: int = 8,
        rerank_threshold: float = 0.25,
        years: Sequence[int] = GATE_YEARS,
    ) -> Dict[str, Any]:
        """
        Aligns each PYQ to top-k resource chunks via FAISS + Cross-Encoder reranking,
        constructs the 10-year binary appearance matrix per resource chunk, and flags
        high-centrality unasked/under-asked gaps.
        """
        if not chunks or not pyqs:
            raise ValueError("Both chunks and pyqs must be non-empty.")

        chunk_texts = [f"{c.subject} | {c.topic} | {c.subtopic}: {c.text}" for c in chunks]
        pyq_texts = [f"{p.subject} | {p.topic}: {p.text}" for p in pyqs]

        chunk_emb = self.encode_texts(chunk_texts)
        pyq_emb = self.encode_texts(pyq_texts)

        index = self.build_faiss_index(chunk_emb)
        _, candidate_indices = self.search_index(index, chunk_emb, pyq_emb, top_k=top_k)

        year_list = list(years)
        year_to_col = {y: idx for idx, y in enumerate(year_list)}
        appearance_matrix = np.zeros((len(chunks), len(year_list)), dtype=np.int32)
        chunk_pyq_matches: Dict[str, List[Dict[str, Any]]] = {c.chunk_id: [] for c in chunks}

        for p_idx, pyq in enumerate(pyqs):
            cand_ids = candidate_indices[p_idx]
            cand_texts = [chunk_texts[i] for i in cand_ids]
            rerank_scores = self.rerank_pairs(pyq_texts[p_idx], cand_texts)

            best_local = int(np.argmax(rerank_scores))
            best_score = float(rerank_scores[best_local])
            best_chunk_idx = int(cand_ids[best_local])

            # Also credit subject+topic exact match in demo mode if score is close
            effective_threshold = 0.12 if self.demo_mode else rerank_threshold
            if best_score >= effective_threshold or (
                chunks[best_chunk_idx].subject == pyq.subject
                and chunks[best_chunk_idx].topic == pyq.topic
            ):
                col = year_to_col.get(pyq.year)
                if col is not None:
                    appearance_matrix[best_chunk_idx, col] = 1
                chunk_pyq_matches[chunks[best_chunk_idx].chunk_id].append(
                    {
                        "pyq_id": pyq.pyq_id,
                        "year": pyq.year,
                        "question_type": pyq.question_type,
                        "marks": pyq.marks,
                        "organizing_iit": pyq.organizing_iit,
                        "rerank_score": round(best_score, 4),
                        "text": pyq.text,
                    }
                )

        # Compute intra-corpus semantic centrality per chunk
        sim_chunks = chunk_emb @ chunk_emb.T
        np.fill_diagonal(sim_chunks, 0.0)
        centrality = np.clip(sim_chunks, 0.0, None).mean(axis=1)
        if centrality.max() > 0:
            centrality = centrality / centrality.max()

        # Build structured alignment dataframe
        rows: List[Dict[str, Any]] = []
        for idx, chunk in enumerate(chunks):
            vec = appearance_matrix[idx].tolist()
            total_hits = int(sum(vec))
            is_gap = bool(total_hits <= 1 and float(centrality[idx]) >= 0.45)
            rows.append(
                {
                    "chunk_id": chunk.chunk_id,
                    "subject": chunk.subject,
                    "topic": chunk.topic,
                    "subtopic": chunk.subtopic,
                    "source_repo": chunk.source_repo,
                    "text": chunk.text,
                    "centrality": round(float(centrality[idx]), 4),
                    "total_10y_hits": total_hits,
                    "is_high_centrality_gap": is_gap,
                    "appearance_vector": vec,
                    "matched_pyqs": chunk_pyq_matches[chunk.chunk_id],
                }
            )

        alignment_df = pd.DataFrame(rows)
        return {
            "alignment_df": alignment_df,
            "appearance_matrix": appearance_matrix,
            "chunk_embeddings": chunk_emb,
            "years": year_list,
            "matched_pyq_map": chunk_pyq_matches,
        }

    def discover_latent_subtopics(
        self,
        chunks: List[ResourceChunk],
        embeddings: Optional[np.ndarray] = None,
        min_topic_size: int = 3,
    ) -> Dict[str, Any]:
        """
        Optional BERTopic latent sub-topic discovery over resource chunks.
        Gracefully falls back if BERTopic/UMAP/HDBSCAN cannot fit on tiny corpora.
        """
        if self.demo_mode or len(chunks) < max(6, min_topic_size * 2):
            # Lightweight subject-topic grouping fallback
            clusters: Dict[str, int] = {}
            labels: List[int] = []
            for c in chunks:
                key = f"{c.subject}::{c.topic}"
                if key not in clusters:
                    clusters[key] = len(clusters)
                labels.append(clusters[key])
            return {
                "method": "subject-topic-fallback",
                "num_topics": len(clusters),
                "topic_labels": labels,
                "topic_names": {v: k for k, v in clusters.items()},
            }

        try:
            from bertopic import BERTopic
            from hdbscan import HDBSCAN
            from umap import UMAP

            umap_model = UMAP(
                n_neighbors=min(10, len(chunks) - 1),
                n_components=min(5, len(chunks) - 2),
                min_dist=0.0,
                metric="cosine",
                random_state=42,
            )
            hdbscan_model = HDBSCAN(
                min_cluster_size=min_topic_size,
                metric="euclidean",
                prediction_data=True,
            )
            topic_model = BERTopic(
                umap_model=umap_model,
                hdbscan_model=hdbscan_model,
                verbose=False,
            )
            docs = [c.text for c in chunks]
            topics, _ = topic_model.fit_transform(docs, embeddings=embeddings)
            info = topic_model.get_topic_info()
            topic_names = {
                int(row["Topic"]): str(row["Name"]) for _, row in info.iterrows()
            }
            return {
                "method": "bertopic",
                "num_topics": len([t for t in set(topics) if t != -1]),
                "topic_labels": [int(t) for t in topics],
                "topic_names": topic_names,
            }
        except Exception as exc:
            logger.warning("BERTopic discovery failed (%s); returning fallback.", exc)
            return {
                "method": "fallback",
                "num_topics": 0,
                "topic_labels": [-1] * len(chunks),
                "topic_names": {},
            }


def get_sample_gate_corpus() -> Tuple[List[ResourceChunk], List[PYQItem]]:
    """
    Returns a curated, syllabus-faithful sample of GATE CSE resource chunks
    (referencing Priyanshuu-2109/GATE-CSE-notes, GATEOverflow/GO-PDFs,
    Aparnaraha/Gate2027, gadepall/GATE) and 10 years of PYQs (2017-2026).
    """
    chunks = [
        ResourceChunk(
            "CHK-ALG-01", "Algorithms", "Graph Algorithms", "Minimum Spanning Trees & Cut Property",
            "Priyanshuu-2109/GATE-CSE-notes",
            "Kruskal and Prim algorithms rely on the cut property of weighted undirected graphs; unique edge weights guarantee a unique MST.",
        ),
        ResourceChunk(
            "CHK-ALG-02", "Algorithms", "Dynamic Programming", "Matrix Chain & Optimal Substructure",
            "Aparnaraha/Gate2027",
            "DP formulations for longest common subsequence, 0/1 knapsack, and matrix chain multiplication in O(n^3) time.",
        ),
        ResourceChunk(
            "CHK-ALG-03", "Algorithms", "NP-Completeness", "Polynomial-Time Reductions & 3-SAT",
            "Priyanshuu-2109/GATE-CSE-notes",
            "Karp reductions from 3-SAT to Clique, Vertex Cover, and Hamiltonian Cycle; co-NP closure and P vs NP decision problems.",
        ),
        ResourceChunk(
            "CHK-OS-01", "Operating Systems", "CPU Scheduling & Deadlocks", "Banker's Algorithm & Resource Allocation",
            "Priyanshuu-2109/GATE-CSE-notes",
            "Safety algorithm in Banker's deadlock avoidance, resource allocation graphs with single vs multi-instance resources.",
        ),
        ResourceChunk(
            "CHK-OS-02", "Operating Systems", "Memory Management", "Multi-level Paging & TLB Effective Access Time",
            "Aparnaraha/Gate2027",
            "Virtual address translation, inverted page tables, TLB hit ratio impact on EAT, and Belady's anomaly in FIFO.",
        ),
        ResourceChunk(
            "CHK-OS-03", "Operating Systems", "Synchronization", "Semaphores, Monitors & Readers-Writers",
            "GATEOverflow/GO-PDFs",
            "Counting and binary semaphores, deadlock/starvation in dining philosophers, and test-and-set atomic spinlocks.",
        ),
        ResourceChunk(
            "CHK-DB-01", "Databases", "Indexing & File Structures", "B+ Tree Order & Block Split Calculations",
            "Priyanshuu-2109/GATE-CSE-notes",
            "B+ tree node fanout calculation from block size, key size, record/block pointers, and minimum fill factor.",
        ),
        ResourceChunk(
            "CHK-DB-02", "Databases", "Transaction Management", "Conflict Serializability & Thomas Write Rule",
            "Aparnaraha/Gate2027",
            "Precedence graphs for conflict serializability, view serializability, strict 2PL, and timestamp ordering protocols.",
        ),
        ResourceChunk(
            "CHK-DB-03", "Databases", "Relational Algebra & SQL", "Division Operator, Tuple Calculus & Nested Queries",
            "GATEOverflow/GO-PDFs",
            "Correlated subqueries with EXISTS/NOT EXISTS, NULL three-valued logic, and outer join cardinality bounds.",
        ),
        ResourceChunk(
            "CHK-CN-01", "Computer Networks", "Transport Layer", "TCP Congestion Control (AIMD, Slow Start)",
            "Priyanshuu-2109/GATE-CSE-notes",
            "TCP Reno/Tahoe cwnd dynamics, fast retransmit after 3 duplicate ACKs, and throughput-bandwidth-delay product.",
        ),
        ResourceChunk(
            "CHK-CN-02", "Computer Networks", "Network Layer", "CIDR Subnetting & Longest Prefix Match",
            "gadepall/GATE",
            "IPv4 fragmentation offset calculations, CIDR route aggregation, and distance-vector count-to-infinity.",
        ),
        ResourceChunk(
            "CHK-TOC-01", "Theory of Computation", "Undecidability", "Rice's Theorem & Turing Machine Reductions",
            "Priyanshuu-2109/GATE-CSE-notes",
            "Recursive vs recursively enumerable languages, Post Correspondence Problem, and decidability of CFL emptiness.",
        ),
        ResourceChunk(
            "CHK-TOC-02", "Theory of Computation", "Context-Free Grammars", "Pumping Lemma & Closure Properties",
            "Aparnaraha/Gate2027",
            "Deterministic CFLs vs CFLs, closure under intersection with regular languages, and CYK parsing complexity.",
        ),
        ResourceChunk(
            "CHK-CD-01", "Compiler Design", "Syntax Analysis", "LR(1), LALR(1) & Shift-Reduce Conflicts",
            "Priyanshuu-2109/GATE-CSE-notes",
            "FIRST/FOLLOW sets, SLR(1) vs LALR(1) vs CLR(1) item state counts, and operator precedence parsing.",
        ),
        ResourceChunk(
            "CHK-COA-01", "Computer Organization", "Pipelining & Cache", "Data Hazards, Forwarding & Set-Associative Cache",
            "gadepall/GATE",
            "5-stage RISC pipeline stalls, branch prediction penalty, and tag/index/offset bit split in set-associative caches.",
        ),
        ResourceChunk(
            "CHK-DM-01", "Discrete Mathematics", "Graph Theory & Combinatorics", "Chromatic Number, Planar Graphs & Euler Formula",
            "gadepall/GATE",
            "Euler formula v - e + f = 2, Kuratowski K5/K3,3 non-planarity, and chromatic polynomials of trees and cycles.",
        ),
    ]

    pyqs = [
        PYQItem("PYQ-2017-ALG1", 2017, "Algorithms", "Graph Algorithms", "MCQ", 2, "IIT Roorkee",
                "Consider a connected undirected graph with distinct edge weights. Which statement about Kruskal's MST is true?", "A"),
        PYQItem("PYQ-2018-OS2", 2018, "Operating Systems", "Memory Management", "NAT", 2, "IIT Guwahati",
                "A system uses 2-level paging with TLB hit ratio 0.9, TLB lookup 10ns, memory access 100ns. Compute EAT in ns.", "129"),
        PYQItem("PYQ-2019-DB1", 2019, "Databases", "Indexing & File Structures", "NAT", 2, "IIT Madras",
                "A B+ tree has block size 4096 bytes, search key 12 bytes, block pointer 8 bytes. Find max order of internal node.", "205"),
        PYQItem("PYQ-2019-CN1", 2019, "Computer Networks", "Transport Layer", "MCQ", 2, "IIT Madras",
                "In TCP congestion control, if cwnd reaches ssthresh during slow start, what happens on the next RTT?", "B"),
        PYQItem("PYQ-2020-TOC1", 2020, "Theory of Computation", "Undecidability", "MCQ", 2, "IIT Delhi",
                "Which of the following decision problems for Turing machines is undecidable by Rice's theorem?", "C"),
        PYQItem("PYQ-2020-COA1", 2020, "Computer Organization", "Pipelining & Cache", "NAT", 2, "IIT Delhi",
                "A 4-way set-associative cache of 64KB with 64B blocks and 32-bit physical address. Find number of tag bits.", "18"),
        PYQItem("PYQ-2021-DB2", 2021, "Databases", "Transaction Management", "MSQ", 2, "IIT Bombay",
                "Which of the following schedules are conflict serializable and recoverable under strict 2PL?", "A,C"),
        PYQItem("PYQ-2021-OS3", 2021, "Operating Systems", "Synchronization", "MCQ", 2, "IIT Bombay",
                "Consider two processes sharing binary semaphores S1 and S2. Identify whether deadlock can occur.", "D"),
        PYQItem("PYQ-2022-ALG2", 2022, "Algorithms", "Dynamic Programming", "NAT", 2, "IIT Kharagpur",
                "Find minimum scalar multiplications for matrix chain dimensions 10x30, 30x5, 5x60.", "4500"),
        PYQItem("PYQ-2022-CN2", 2022, "Computer Networks", "Network Layer", "NAT", 2, "IIT Kharagpur",
                "An IPv4 packet of size 1420 bytes is fragmented over an MTU of 520 bytes. Find offset of last fragment.", "120"),
        PYQItem("PYQ-2023-CD1", 2023, "Compiler Design", "Syntax Analysis", "MSQ", 2, "IIT Kanpur",
                "Which of the following statements hold for LALR(1) and CLR(1) parsers on unambiguous CFGs?", "A,B"),
        PYQItem("PYQ-2023-DM1", 2023, "Discrete Mathematics", "Graph Theory & Combinatorics", "NAT", 1, "IIT Kanpur",
                "A connected planar graph has 10 vertices, each of degree 3. How many faces does it have?", "7"),
        PYQItem("PYQ-2024-OS2", 2024, "Operating Systems", "Memory Management", "NAT", 2, "IISc Bengaluru",
                "Given page reference string and 3 frames, compute page faults under LRU vs FIFO.", "9"),
        PYQItem("PYQ-2024-DB3", 2024, "Databases", "Relational Algebra & SQL", "MSQ", 2, "IISc Bengaluru",
                "Which SQL queries return identical tuples in presence of NULL values?", "B,D"),
        PYQItem("PYQ-2025-CN1", 2025, "Computer Networks", "Transport Layer", "NAT", 2, "IIT Roorkee",
                "A TCP sender has RTT 40ms and MSS 1KB. Compute steady-state throughput at cwnd 32KB.", "6.4"),
        PYQItem("PYQ-2025-TOC1", 2025, "Theory of Computation", "Undecidability", "MSQ", 2, "IIT Roorkee",
                "Identify which language families are closed under complementation and intersection with regular sets.", "A,D"),
        PYQItem("PYQ-2026-COA1", 2026, "Computer Organization", "Pipelining & Cache", "NAT", 2, "IIT Guwahati",
                "In a 5-stage pipeline with branch resolution in EX stage and 20% branch frequency, compute CPI.", "1.4"),
        PYQItem("PYQ-2026-ALG1", 2026, "Algorithms", "Graph Algorithms", "MSQ", 2, "IIT Guwahati",
                "Which properties hold for minimum bottleneck spanning trees vs minimum spanning trees?", "A,C"),
    ]
    return chunks, pyqs
