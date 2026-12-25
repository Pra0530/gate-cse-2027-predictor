import type { SubjectId } from "./gateData";

export type YouTubeType = "One-Shot Revision" | "PYQ Session" | "Concept Playlist";

export interface YouTubeResource {
  id: string;
  subjectId: SubjectId | "marathons";
  title: string;
  creator: string;
  type: YouTubeType;
  url: string;
  covers: string;
}

export const YOUTUBE_RESOURCES: YouTubeResource[] = [
  // Algorithms (incl. Graphs)
  {
    id: "yt-algo-1",
    subjectId: "algo",
    title: "Algorithms One Shot Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=YXwIA2j2Ymc",
    covers: "Asymptotic complexity, recurrences/Master Theorem, Greedy, DP, and Graph algorithms",
  },
  {
    id: "yt-algo-2",
    subjectId: "algo",
    title: "Minimum Spanning Trees (Prim's & Kruskal's) | ALL Tricky PYQs",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=W2eDnCoCTuc",
    covers: "MST uniqueness, cut/cycle properties, Prim's vs Kruskal's & heap/DSU complexity",
  },
  {
    id: "yt-algo-3",
    subjectId: "algo",
    title: "Algorithms Complete Playlist",
    creator: "Abdul Bari",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O",
    covers: "BFS/DFS, Dijkstra, Bellman-Ford, Floyd-Warshall, Greedy, DP, Divide & Conquer",
  },
  {
    id: "yt-algo-4",
    subjectId: "algo",
    title: "Asymptotic Notations in Algorithms — ALL GATE PYQs",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=-l0Gy_i47NE",
    covers: "O(), o(), Ω(), ω() comparison traps and growth rate rankings",
  },

  // C & Data Structures
  {
    id: "yt-pds-1",
    subjectId: "pds",
    title: "Data Structure One Shot | Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=aKjRGSFTxhk",
    covers: "Trees, BST/AVL, heaps, hashing, linked lists, stacks & queues with PYQs",
  },
  {
    id: "yt-pds-2",
    subjectId: "pds",
    title: "C Programming One Shot | Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=I5AIUxTfCCw",
    covers: "Pointers, recursion, strings, operators & output-tracing traps",
  },
  {
    id: "yt-pds-3",
    subjectId: "pds",
    title: "C & Data Structures Revision: Part 2",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=85HYnUvR65s",
    covers: "High-yield GATE CSE C & DS revision questions",
  },
  {
    id: "yt-pds-4",
    subjectId: "pds",
    title: "Data Structures & Algorithms for GATE — Complete Playlist",
    creator: "Amit Khurana",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLC36xJgs4dxFCQVvjMrrjcY3XrcMm2GHy",
    covers: "Full GATE-depth DS sequence (plus companion C playlist)",
  },

  // Operating Systems
  {
    id: "yt-os-1",
    subjectId: "os",
    title: "Operating System One Shot | Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=T_7XSmGL7qs",
    covers: "CPU scheduling, fork(), semaphores, deadlocks, paging/EMAT & disk scheduling",
  },
  {
    id: "yt-os-2",
    subjectId: "os",
    title: "Operating Systems GATE PYQs & Revision",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHixlIaarIXGPy-eggJQMxd_",
    covers: "Virtual memory, TLB, synchronization & scheduling PYQ deep dives",
  },
  {
    id: "yt-os-3",
    subjectId: "os",
    title: "Operating System | Vishvadeep Gothi",
    creator: "Unacademy Computer Science",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLG9aCp4uE-s17rFjWM8KchGlffXgOzzVP",
    covers: "Complete GATE OS concepts from process lifecycle through file systems",
  },

  // COA
  {
    id: "yt-coa-1",
    subjectId: "coa",
    title: "COA One Shot | Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=2PqR3Y0QXus",
    covers: "Cache mapping & AMAT, pipelining/hazards, addressing modes & DMA",
  },
  {
    id: "yt-coa-2",
    subjectId: "coa",
    title: "COA PYQ Series (GATE 2026 Maha Revision)",
    creator: "GeeksforGeeks GATE",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=uin7aIJsfEw",
    covers: "High-frequency COA numericals and past GATE questions",
  },
  {
    id: "yt-coa-3",
    subjectId: "coa",
    title: "Pipeline Hazards | COA Brahmastra Batch",
    creator: "Unacademy CS (Vishvadeep Gothi)",
    type: "Concept Playlist",
    url: "https://www.youtube.com/watch?v=pZhO-6SwNPk",
    covers: "RAW/WAR/WAW hazards, forwarding paths & stall cycles",
  },

  // Computer Networks
  {
    id: "yt-cn-1",
    subjectId: "cn",
    title: "GATE 2026 CN Maha Revision | One Shot Full Syllabus",
    creator: "Unacademy CS (Ankit Doyla)",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=4xjwwwF8P7Y",
    covers: "Sliding window, CSMA/CD, CIDR subnetting, routing & TCP congestion control",
  },
  {
    id: "yt-cn-2",
    subjectId: "cn",
    title: "Master Computer Networks — Flow Control | GATE 2027",
    creator: "Unacademy CS (Ankit Doyla)",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=h4J04kSQqpY",
    covers: "Stop-and-Wait, Go-Back-N & Selective Repeat utilization numericals",
  },
  {
    id: "yt-cn-3",
    subjectId: "cn",
    title: "Computer Networks for GATE — Complete Playlist",
    creator: "Amit Khurana",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLC36xJgs4dxHT-TxTy3U1slr5RaBJGaLd",
    covers: "Full GATE CN theory & numerical lectures across all layers",
  },

  // DBMS
  {
    id: "yt-dbms-1",
    subjectId: "dbms",
    title: "DBMS One Shot | Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=9sjuQ53IEtk",
    covers: "ER, SQL/RA, normalization (1NF–BCNF), serializability & B+ trees",
  },
  {
    id: "yt-dbms-2",
    subjectId: "dbms",
    title: "DBMS Compact Course & GATE PYQs",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHh3otU-TnAK-GkqrvvOO33C",
    covers: "Relational model, functional dependencies, SQL & relational algebra PYQs",
  },
  {
    id: "yt-dbms-3",
    subjectId: "dbms",
    title: "Databases (DBMS) for GATE — Complete Playlist",
    creator: "Amit Khurana",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLC36xJgs4dxGcz7nZaxGxxmbJrcgDXhFk",
    covers: "Transactions, 2PL, timestamp ordering, indexing & lossless join proofs",
  },

  // Engineering & Discrete Math
  {
    id: "yt-math-1",
    subjectId: "math",
    title: "Discrete Mathematics One Shot | Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=lGxqVKXG4Rc",
    covers: "Logic, combinatorics, graph theory & high-yield PYQ patterns",
  },
  {
    id: "yt-math-2",
    subjectId: "math",
    title: "Engineering Mathematics Maha Revision | Full Syllabus One-Shot",
    creator: "Kreatryx GATE (Vishal Soni)",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=XEg9Dc3-12U",
    covers: "Linear algebra, calculus, probability & distributions (skip non-CS parts)",
  },
  {
    id: "yt-math-3",
    subjectId: "math",
    title: "Marathon on Linear Algebra GATE PYQs with Tricks",
    creator: "Shrenik Jain",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=s2tR_1KKfgw",
    covers: "Eigenvalues, rank, determinants & systems of linear equations",
  },
  {
    id: "yt-math-4",
    subjectId: "math",
    title: "Discrete Mathematics — Compact Course & GATE PYQs",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHgjPQN2GtCVOCgrkH2zCkSU",
    covers: "Propositional/FOL logic, group theory & compact DM PYQs",
  },

  // TOC
  {
    id: "yt-toc-1",
    subjectId: "toc",
    title: "TOC in One Shot | Complete GATE Course",
    creator: "KnowledgeGATE (Sanchit Jain)",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=gK_V_lzNQg8",
    covers: "Finite automata, RE, CFG, PDA, Turing machines & decidability",
  },
  {
    id: "yt-toc-2",
    subjectId: "toc",
    title: "Decidability, Undecidability, TM & Rice's Theorem",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHiMGiPFIOPJG_ApL43JkILI",
    covers: "High-weightage decidability, reductions & Rice theorem proofs",
  },
  {
    id: "yt-toc-3",
    subjectId: "toc",
    title: "Theory of Computation | Complete Playlist",
    creator: "GO Classes for GATE CS",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHhXeEdbXsi34ePvUjL8I-Q9",
    covers: "Regular/CFL closure properties, DFA minimization & grammar proofs",
  },

  // Compiler Design
  {
    id: "yt-cd-1",
    subjectId: "cd",
    title: "Compiler Design Marathon | Most Asked Topics & Many GATE PYQs",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=fjygOTLfpAw",
    covers: "LL(1), LR/SLR/LALR/CLR conflicts, SDT, ICG & liveness analysis",
  },
  {
    id: "yt-cd-2",
    subjectId: "cd",
    title: "Compiler Design One Shot | Maha Revision",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=PyACgqO2U8k",
    covers: "Rapid full-syllabus revision of lexical, parsing, SDT & optimization",
  },
  {
    id: "yt-cd-3",
    subjectId: "cd",
    title: "Compiler Design Complete Playlist",
    creator: "GO Classes for GATE CS",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHjy3eH_qRImIs5dVUTpr9ga",
    covers: "In-depth GATE CD theory & solved examples",
  },

  // Digital Logic
  {
    id: "yt-digital-1",
    subjectId: "digital",
    title: "Digital Electronics One Shot | Maha Revision | Mission GATE 2026",
    creator: "GATE Wallah CSE & DA",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=neohkz23NXA",
    covers: "Number systems, Boolean algebra, K-maps, combinational & sequential circuits",
  },
  {
    id: "yt-digital-2",
    subjectId: "digital",
    title: "GATE 2027 Digital Logic One Shot | Number System & Boolean Algebra",
    creator: "GeeksforGeeks GATE (Chandan Jha)",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=NzM8iCKrhdg",
    covers: "Fast problem-solving revision for core GATE 2027 Digital Logic",
  },
  {
    id: "yt-digital-3",
    subjectId: "digital",
    title: "FSM, Mealy/Moore & Synchronous Sequential Circuits",
    creator: "GO Classes for GATE CS",
    type: "Concept Playlist",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHjd6P9g6XoUm8E33CsUBqDv",
    covers: "Flip-flops, counters, state minimization & sequential circuit traps",
  },

  // General Aptitude
  {
    id: "yt-apt-1",
    subjectId: "aptitude",
    title: "GATE 2026: [05 Hours] Marathon on Aptitude PYQs with Tricks",
    creator: "Shrenik Jain",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=g_V2g2X-ZkI",
    covers: "Quantitative, analytical & verbal aptitude PYQs with fast shortcuts",
  },
  {
    id: "yt-apt-2",
    subjectId: "aptitude",
    title: "General Aptitude One Shot | Revision Through Questions",
    creator: "GATE Wallah",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=U0BaiyNPTik",
    covers: "All-branch question-driven full Aptitude revision",
  },
  {
    id: "yt-apt-3",
    subjectId: "aptitude",
    title: "Marathon on Aptitude GATE 2025 PYQs (All Branches)",
    creator: "Shrenik Jain",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=6L82X2ujlG0",
    covers: "Most recent GATE 2025 aptitude question patterns & speed tricks",
  },

  // Complete Maha-Revision Marathons
  {
    id: "yt-mar-1",
    subjectId: "marathons",
    title: "Marathons Hub | GATE CSE",
    creator: "GO Classes for GATE CS",
    type: "PYQ Session",
    url: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHgz_uIqO3iGfZETeqNAyVUH",
    covers: "Consolidated multi-subject marathons pairing concepts with tricky GATE PYQs",
  },
  {
    id: "yt-mar-2",
    subjectId: "marathons",
    title: "Final Revision Marathon | Coverage of 55+ Marks (GATE CS/IT)",
    creator: "Unacademy Computer Science",
    type: "One-Shot Revision",
    url: "https://www.youtube.com/watch?v=R4pYlqxfQ48",
    covers: "Cross-subject final revision marathon targeting 55+ core marks",
  },
  {
    id: "yt-mar-3",
    subjectId: "marathons",
    title: "Operating System Part 1 PYQ Series (GATE 2026)",
    creator: "GeeksforGeeks GATE",
    type: "PYQ Session",
    url: "https://www.youtube.com/watch?v=d8Y_3e7iguI",
    covers: "Dedicated OS PYQ walkthroughs for final revision",
  },
];

export const SUBJECT_PRIMARY_VIDEO: Record<SubjectId, { label: string; url: string }> = {
  algo: { label: "Algo One-Shot (GW)", url: "https://www.youtube.com/watch?v=YXwIA2j2Ymc" },
  pds: { label: "DS One-Shot (GW)", url: "https://www.youtube.com/watch?v=aKjRGSFTxhk" },
  os: { label: "OS One-Shot (GW)", url: "https://www.youtube.com/watch?v=T_7XSmGL7qs" },
  coa: { label: "COA One-Shot (GW)", url: "https://www.youtube.com/watch?v=2PqR3Y0QXus" },
  cn: { label: "CN Maha Revision", url: "https://www.youtube.com/watch?v=4xjwwwF8P7Y" },
  dbms: { label: "DBMS One-Shot (GW)", url: "https://www.youtube.com/watch?v=9sjuQ53IEtk" },
  math: { label: "DM One-Shot (GW)", url: "https://www.youtube.com/watch?v=lGxqVKXG4Rc" },
  toc: { label: "TOC One-Shot", url: "https://www.youtube.com/watch?v=gK_V_lzNQg8" },
  cd: { label: "CD PYQ Marathon", url: "https://www.youtube.com/watch?v=fjygOTLfpAw" },
  digital: { label: "DL One-Shot (GW)", url: "https://www.youtube.com/watch?v=neohkz23NXA" },
  aptitude: { label: "5h Aptitude PYQs", url: "https://www.youtube.com/watch?v=g_V2g2X-ZkI" },
};
