import type { QuestionType, SubjectId } from "./gateData";

export interface YouTubeMasterQuestion {
  id: string;
  subjectId: SubjectId;
  topicName: string;
  type: QuestionType;
  marks: 1 | 2;
  confidence: number;
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
  sourceCreator: string;
  sourceUrl: string;
}

export const YOUTUBE_MASTER_QUESTIONS: YouTubeMasterQuestion[] = [
  // ==================== 1. ALGORITHMS (3) ====================
  {
    id: "ytq-algo-1",
    subjectId: "algo",
    topicName: "MST Cut & Cycle Properties (Duplicate Weights)",
    type: "MSQ",
    marks: 2,
    confidence: 97,
    question:
      "Let G = (V, E) be a connected, undirected, weighted graph with V = {A, B, C, D, E} and edges:\nAB = 2, AC = 2, BC = 4, BD = 3, CD = 3, CE = 5, DE = 1.\n\nWhich of the following statements are TRUE?",
    options: [
      "Every MST of G has total weight 8, and G has exactly 2 distinct MSTs.",
      "Because w(AB) = w(AC) = 2 are tied, neither AB nor AC belongs to every MST of G.",
      "Edge BC cannot belong to any MST of G.",
      "If w(DE) is increased from 1 to 5, edge DE still belongs to at least one MST of G.",
    ],
    correctAnswer: ["A", "C", "D"],
    explanation:
      "• (A) TRUE: All spanning trees give minimum weight 8 with exactly 2 MSTs: {AB, AC, BD, DE} and {AB, AC, CD, DE}.\n• (B) FALSE: Tied weights do NOT automatically stop edges from being mandatory — both AB and AC appear in every MST (swapping either with BC=4 raises total weight to 10).\n• (C) TRUE: In cycle A–B–C–A, BC=4 is strictly the heaviest edge, so by the cycle property it cannot belong to any MST.\n• (D) TRUE: When w(DE)=5, the cut {E} | {A,B,C,D} has two tied minimum edges (CE=5 and DE=5), giving 4 MSTs of weight 12 — 2 contain DE and 2 contain CE.",
    sourceCreator: "GO Classes — MST Tricky PYQs",
    sourceUrl: "https://www.youtube.com/watch?v=W2eDnCoCTuc",
  },
  {
    id: "ytq-algo-2",
    subjectId: "algo",
    topicName: "Strict vs Non-Strict Asymptotics & Oscillating Functions",
    type: "MSQ",
    marks: 2,
    confidence: 96,
    question:
      "For n ≥ 2, define:\nf₁(n) = 2^(√(2·log₂ n)),   f₂(n) = (log₂ n)^(log₂ n),   f₃(n) = n^(log₂ log₂ n),   g(n) = n^(1 + (-1)^n).\n\nWhich of the following statements are TRUE?",
    options: [
      "f₂(n) = Θ(f₃(n)).",
      "f₁(n) = o(n).",
      "g(n) = o(n²).",
      "For all positive functions p(n) and q(n), if p(n) ≠ O(q(n)), then p(n) = Ω(q(n)).",
    ],
    correctAnswer: ["A", "B"],
    explanation:
      "• (A) TRUE: f₂(n) = (2^(log₂ log₂ n))^(log₂ n) = (2^(log₂ n))^(log₂ log₂ n) = n^(log₂ log₂ n) = f₃(n) identically.\n• (B) TRUE: log₂ f₁(n) = √(2·log₂ n), whereas log₂ n grows faster; thus √(2·log₂ n) − log₂ n → −∞, so f₁(n)/n → 0.\n• (C) FALSE: For even n, g(n) = n², so g(n)/n² = 1 ↛ 0. Thus g(n) = O(n²), NOT o(n²).\n• (D) FALSE: Take p(n) = g(n) = n^(1+(-1)^n) and q(n) = n. For even n, p(n)=n² > cn; for odd n, p(n)=1 < cn. Neither O nor Ω holds.",
    sourceCreator: "GO Classes — Asymptotics ALL PYQs",
    sourceUrl: "https://www.youtube.com/watch?v=-l0Gy_i47NE",
  },
  {
    id: "ytq-algo-3",
    subjectId: "algo",
    topicName: "Dijkstra's Failure with Negative Edge (No Cycle)",
    type: "NAT",
    marks: 2,
    confidence: 95,
    question:
      "Consider a directed acyclic graph (DAG) with vertices {S, A, B, C, D} and directed edge weights:\nS → A (6),  S → B (3),  B → C (1),  A → C (−5),  C → D (2).\n\nStandard textbook Dijkstra's algorithm is run from source S (each extracted minimum-distance vertex is marked finalized and never re-relaxed). Let d_Dij(D) be the distance Dijkstra reports for D, and d_true(D) be the true shortest-path distance from S to D.\nCompute d_Dij(D) − d_true(D).",
    correctAnswer: "3",
    explanation:
      "• Dijkstra order: S(0) relaxes A=6, B=3 → extracts B(3), relaxes C=4 → extracts C(4), relaxes D=6 → extracts A(6), sees A→C = 6+(−5) = 1, IGNORED because C is already finalized → extracts D(6). So d_Dij(D) = 6.\n• True shortest path (Bellman-Ford): S → A → C → D = 6 − 5 + 2 = 3.\n• Difference: 6 − 3 = 3.",
    sourceCreator: "Abdul Bari & GATE Wallah Algo",
    sourceUrl: "https://www.youtube.com/watch?v=YXwIA2j2Ymc",
  },

  // ==================== 2. C & DATA STRUCTURES (3) ====================
  {
    id: "ytq-pds-1",
    subjectId: "pds",
    topicName: "Pointer Precedence & Double Indirection",
    type: "NAT",
    marks: 2,
    confidence: 96,
    question:
      "What integer does the following strictly conforming ISO C11 program print?\n\nint main(void) {\n    int a[6] = {10, 20, 30, 40, 50, 60};\n    int *p = a + 1;\n    int *ptrs[3] = {a + 3, a + 1, a + 4};\n    int **q = ptrs;\n\n    int x = *p++;\n    int y = (*p)++;\n    int z = *(*(q + 1) + 1);\n    int w = (int)((a + 5) - p);\n    printf(\"%d\\n\", x + y + z + w + a[2]);\n    return 0;\n}",
    correctAnswer: "115",
    explanation:
      "• Initially p = &a[1] (20), q = &ptrs[0].\n• x = *p++: postfix ++ binds tighter than *, so it reads *p = 20 and moves p to &a[2]. x = 20.\n• y = (*p)++: reads a[2] = 30, increments a[2] to 31; p stays at &a[2]. y = 30.\n• z = *(*(q+1)+1) = *(ptrs[1]+1) = *(&a[1]+1) = a[2] = 31.\n• w = (&a[5] − &a[2]) = 3.\n• Sum: x + y + z + w + a[2] = 20 + 30 + 31 + 3 + 31 = 115.",
    sourceCreator: "GATE Wallah C One-Shot & GO Classes",
    sourceUrl: "https://www.youtube.com/watch?v=I5AIUxTfCCw",
  },
  {
    id: "ytq-pds-2",
    subjectId: "pds",
    topicName: "Recursion with Static State During Unwinding",
    type: "NAT",
    marks: 2,
    confidence: 96,
    question:
      "What integer does the following strictly conforming ISO C11 program print?\n\nint f(int n) {\n    static int s = 1;\n    if (n <= 1) return s;\n    if (n % 2 == 0) {\n        s = s + 2;\n        int r = f(n / 2);\n        return r + s;\n    }\n    s = s + 1;\n    return f(n - 1) + n;\n}\nint main(void) { printf(\"%d\\n\", f(7)); return 0; }",
    correctAnswer: "31",
    explanation:
      "• Descent (mutates shared static s):\n  f(7): odd → s:1→2, calls f(6) + 7.\n  f(6): even → s:2→4, calls f(3), then adds current s.\n  f(3): odd → s:4→5, calls f(2) + 3.\n  f(2): even → s:5→7, calls f(1), then adds current s.\n  f(1): base → returns s = 7.\n• Unwinding (s is now 7 everywhere; sequence point ';' guarantees updated s=7 is read):\n  f(2) = 7 + 7 = 14 → f(3) = 14 + 3 = 17 → f(6) = 17 + 7 = 24 → f(7) = 24 + 7 = 31.",
    sourceCreator: "GATE Wallah C One-Shot & Amit Khurana",
    sourceUrl: "https://www.youtube.com/watch?v=85HYnUvR65s",
  },
  {
    id: "ytq-pds-3",
    subjectId: "pds",
    topicName: "Max-Heap: Sequential Insertion vs Build-Max-Heap",
    type: "NAT",
    marks: 2,
    confidence: 95,
    question:
      "Consider the keys [10, 20, 30, 40, 50, 60, 70, 80, 90]:\n• S_seq = total element swaps when inserting these 9 keys one by one into an empty Max-Heap (sift-up).\n• S_build = total element swaps when running Floyd's bottom-up Build-Max-Heap on the same array (calling max_heapify from index 3 down to 0, 0-indexed).\n\nCompute S_seq − S_build.",
    correctAnswer: "9",
    explanation:
      "• Sequential sift-up swaps: 0(10) + 1(20) + 1(30) + 2(40) + 2(50) + 2(60) + 2(70) + 3(80) + 3(90) = 16.\n• Bottom-up Build-Max-Heap:\n  i=3 (40): swap w/ 90 → 1\n  i=2 (30): swap w/ 70 → 1\n  i=1 (20): swap w/ 90, 80 → 2\n  i=0 (10): swap w/ 90, 80, 40 → 3\n  Total S_build = 1+1+2+3 = 7.\n• Difference: 16 − 7 = 9.",
    sourceCreator: "GATE Wallah DS One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=aKjRGSFTxhk",
  },

  // ==================== 3. OPERATING SYSTEMS (3) ====================
  {
    id: "ytq-os-1",
    subjectId: "os",
    topicName: "fork() Process Tree with Short-Circuit || and &&",
    type: "NAT",
    marks: 2,
    confidence: 97,
    question:
      "Assume every fork() succeeds and stdout is unbuffered:\n\nint main(void) {\n    if (fork() || fork())\n        fork();\n    if (fork() && fork())\n        printf(\"X\");\n    printf(\"Y\");\n    return 0;\n}\n\nLet n_X be total 'X' printed and n_Y be total 'Y' printed. Compute n_X + n_Y.",
    correctAnswer: "20",
    explanation:
      "• After `if (fork() || fork()) fork();`:\n  P0 spawns P1, short-circuits ||, spawns P3 (2 procs).\n  P1 gets 0, evaluates 2nd fork() → spawns P2; P1 enters if, spawns P4 (2 procs). P2 skips if (1 proc).\n  Total reaching next statement = 2 + 2 + 1 = 5 processes.\n• In `if (fork() && fork()) printf(\"X\");`: each process spawns c1 (skips X) and c2 (skips X); only parent prints X once → each becomes 3 processes.\n• n_X = 5×1 = 5, n_Y = 5×3 = 15 → n_X + n_Y = 20.",
    sourceCreator: "GO Classes OS PYQs",
    sourceUrl: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHixlIaarIXGPy-eggJQMxd_",
  },
  {
    id: "ytq-os-2",
    subjectId: "os",
    topicName: "Multi-Level Paging Depth & Sequential TLB EMAT",
    type: "NAT",
    marks: 2,
    confidence: 97,
    question:
      "A byte-addressable system has a 46-bit virtual address space, 4 KB page size, and 8-byte page table entries (PTEs). Each page table occupies exactly one page. TLB hit ratio is 90%, TLB lookup time is 10 ns, and main memory access time is 100 ns. Assuming sequential TLB lookup and 0 page faults, find the Effective Memory Access Time (EMAT) in ns.",
    correctAnswer: "150",
    explanation:
      "• Offset = log₂(4096) = 12 bits ⇒ VPN = 46 − 12 = 34 bits.\n• PTEs per page = 4096 / 8 = 512 = 2⁹ ⇒ 9 bits/level.\n• Levels L = ⌈34 / 9⌉ = 4 (7 + 9 + 9 + 9 + 12).\n• Hit time = 10 + 100 = 110 ns.\n• Miss time = 10 + (4+1)×100 = 510 ns.\n• EMAT = 0.90(110) + 0.10(510) = 99 + 51 = 150 ns.",
    sourceCreator: "GATE Wallah OS One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=T_7XSmGL7qs",
  },
  {
    id: "ytq-os-3",
    subjectId: "os",
    topicName: "Semaphore Precedence Graph & Unbounded Permit Trap",
    type: "MSQ",
    marks: 2,
    confidence: 96,
    question:
      "Three concurrent processes share counting semaphores initialized to a = 1, b = 0, c = 0:\nX: while(1) { P(a); print('0'); V(b); V(c); }\nY: while(1) { P(b); print('1'); V(a); }\nZ: while(1) { P(c); print('1'); V(a); }\n\nWhich of the following statements are TRUE?",
    options: [
      "01100 is a valid output prefix.",
      "010111 is a valid output prefix.",
      "00110 is a valid output prefix.",
      "The value of semaphore 'a' is always bounded above by 2.",
    ],
    correctAnswer: ["A", "B"],
    explanation:
      "• (A) TRUE: X(0) → Y(1) → Z(1) [now a=2,b=0,c=0] → X(0) → X(0) prints 01100.\n• (B) TRUE: X(0) → Y(1) → X(0) → Y(1) → Z(1) → Z(1) prints 010111.\n• (C) FALSE: After the first '0', a=0; at least one '1' (Y or Z) must execute V(a) before X can print a second '0'.\n• (D) FALSE: Each full round (X, Y, Z) changes (a, b, c) by (+1, 0, 0). After k rounds, a = k + 1, so 'a' is unbounded!",
    sourceCreator: "GO Classes — Semaphores Tour",
    sourceUrl: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHixlIaarIXGPy-eggJQMxd_",
  },

  // ==================== 4. COA (3) ====================
  {
    id: "ytq-coa-1",
    subjectId: "coa",
    topicName: "5-Stage Pipeline with Load-Use Forwarding & Taken Branch",
    type: "NAT",
    marks: 2,
    confidence: 97,
    question:
      "In a 5-stage in-order RISC pipeline (IF, ID, EX, MEM, WB; 1 cycle/stage) with EX→EX and MEM→EX forwarding enabled, branches are predicted not-taken and resolved at the end of EX:\n\nI1: LW  R1, 0(R2)\nI2: ADD R3, R1, R4\nI3: SUB R5, R3, R6\nI4: BEQ R5, R0, L1   ; TAKEN\nI5: OR  R7, R8, R9\nI6: AND R10, R11, R12\nL1 (I7): ADD R13, R1, R3\n\nHow many total clock cycles are required from I1's IF to I7's WB?",
    correctAnswer: "12",
    explanation:
      "• 5 executed instructions (I1, I2, I3, I4, I7) ⇒ ideal = 5 + 4 = 9 cycles.\n• I1→I2 load-use hazard on R1 adds 1 stall cycle (I2 enters EX at cycle 5 via MEM→EX).\n• I2→I3 (R3) and I3→I4 (R5) are forwarded EX→EX with 0 stalls.\n• I4 (BEQ) resolves TAKEN at end of EX (cycle 7), flushing I5 & I6 → 2-cycle branch penalty (I7 enters IF at cycle 8, finishes WB at cycle 12).\n• Total = 9 + 1 + 2 = 12 cycles.",
    sourceCreator: "Vishvadeep Gothi — Pipeline Hazards",
    sourceUrl: "https://www.youtube.com/watch?v=pZhO-6SwNPk",
  },
  {
    id: "ytq-coa-2",
    subjectId: "coa",
    topicName: "4-Way Set-Associative Write-Back Cache Tag Directory",
    type: "NAT",
    marks: 2,
    confidence: 96,
    question:
      "A byte-addressable computer uses a 36-bit physical address and a 64 KB, 4-way set-associative, write-back data cache with 64-byte blocks. Each block stores its tag, 1 valid bit, and 1 dirty bit. Find the total size of the tag directory in KB (1 KB = 1024 B).",
    correctAnswer: "3",
    explanation:
      "• Block offset = log₂(64) = 6 bits.\n• Total cache lines = 64 KB / 64 B = 1024.\n• Sets = 1024 / 4 = 256 = 2⁸ ⇒ index = 8 bits.\n• Tag bits = 36 − 8 − 6 = 22 bits.\n• Metadata/block = 22 + 1 (valid) + 1 (dirty) = 24 bits = 3 bytes.\n• Tag directory = 1024 × 3 B = 3072 B = 3 KB.",
    sourceCreator: "GfG COA PYQ Series & GATE Wallah",
    sourceUrl: "https://www.youtube.com/watch?v=uin7aIJsfEw",
  },
  {
    id: "ytq-coa-3",
    subjectId: "coa",
    topicName: "Expanding Opcode Design",
    type: "NAT",
    marks: 2,
    confidence: 94,
    question:
      "A processor has fixed 16-bit instructions and 64 general-purpose registers (6 bits each). Using an expanding opcode scheme, it supports 14 two-address instructions and 100 one-address instructions. What is the maximum number of zero-address instructions supported?",
    correctAnswer: "1792",
    explanation:
      "• 2-address opcode width = 16 − 12 = 4 bits (16 patterns).\n• Leftover after 14 instructions: 16 − 14 = 2 prefixes.\n• Available 1-address encodings: 2 × 2⁶ = 128.\n• Leftover after 100 instructions: 128 − 100 = 28 prefixes.\n• Max 0-address instructions: 28 × 2⁶ = 28 × 64 = 1792.",
    sourceCreator: "GATE Wallah COA One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=2PqR3Y0QXus",
  },

  // ==================== 5. COMPUTER NETWORKS (3) ====================
  {
    id: "ytq-cn-1",
    subjectId: "cn",
    topicName: "Minimum Sequence-Number Bits: GBN vs Selective Repeat",
    type: "NAT",
    marks: 2,
    confidence: 97,
    question:
      "Two hosts communicate over a 2 Mbps link of length 1800 km (propagation speed = 2×10⁸ m/s). Data frame size is 1000 bytes; ACK transmission time is negligible. Let n_GBN and n_SR be the minimum sequence-number bits required for 100% link utilization (no errors) under Go-Back-N and Selective Repeat, respectively.\nCompute n_GBN + n_SR.",
    correctAnswer: "7",
    explanation:
      "• T_t = (1000×8)/(2×10⁶) = 4 ms; T_p = (1800×10³)/(2×10⁸) = 9 ms.\n• a = T_p / T_t = 2.25 ⇒ W_min = ⌈1 + 2a⌉ = ⌈5.5⌉ = 6.\n• GBN: 2^n − 1 ≥ 6 ⇒ n_GBN = 3.\n• SR: 2^(n−1) ≥ 6 ⇒ n−1 ≥ 3 ⇒ n_SR = 4 (trap: n=3 only allows W_s=4!).\n• Sum: 3 + 4 = 7.",
    sourceCreator: "Ankit Doyla — Flow Control GATE 2027",
    sourceUrl: "https://www.youtube.com/watch?v=h4J04kSQqpY",
  },
  {
    id: "ytq-cn-2",
    subjectId: "cn",
    topicName: "TCP Congestion Control (Slow Start, 3-Dup-ACK, Timeout)",
    type: "NAT",
    marks: 2,
    confidence: 97,
    question:
      "A TCP connection has MSS = 2 KB, initial cwnd = 1 MSS, and ssthresh = 16 MSS. In slow start cwnd doubles per RTT; in CA cwnd grows by +1 MSS/RTT. On 3-dup-ACK: ssthresh = ⌊cwnd/2⌋ and cwnd = ssthresh. On timeout: ssthresh = ⌊cwnd/2⌋ and cwnd = 1 MSS.\nIf a 3-dup-ACK happens at the end of Round 6 and a timeout happens at the end of Round 10, what is cwnd (in KB) at the start of Round 13?",
    correctAnswer: "8",
    explanation:
      "• Rounds 1→5 (SS): 1 → 2 → 4 → 8 → 16 MSS.\n• Round 6 (CA): 17 MSS → 3-dup-ACK ⇒ ssthresh = 8, cwnd = 8 MSS.\n• Rounds 7→10 (CA): 8 → 9 → 10 → 11 MSS → timeout ⇒ ssthresh = 5, cwnd = 1 MSS.\n• Round 11: 1 MSS → Round 12: 2 MSS → Round 13: 4 MSS = 4 × 2 KB = 8 KB.",
    sourceCreator: "Ankit Doyla — CN Maha Revision",
    sourceUrl: "https://www.youtube.com/watch?v=4xjwwwF8P7Y",
  },
  {
    id: "ytq-cn-3",
    subjectId: "cn",
    topicName: "Go-Back-N Periodic Packet Loss",
    type: "NAT",
    marks: 2,
    confidence: 95,
    question:
      "A sender transmits 8 packets (1..8) using Go-Back-N with sender window size W_s = 4. Every 5th transmitted packet (counting both initial transmissions and retransmissions) is lost. On losing packet p, the sender finishes remaining in-flight packets in its window before timing out and retransmitting from p. How many total packet transmissions occur?",
    correctAnswer: "16",
    explanation:
      "• 1:P1, 2:P2, 3:P3, 4:P4, 5:P5(LOST), 6:P6, 7:P7, 8:P8 → restart at P5.\n• 9:P5, 10:P6(LOST), 11:P7, 12:P8 → restart at P6.\n• 13:P6, 14:P7, 15:P8(LOST) → timeout on P8.\n• 16:P8(OK) → done! Total = 16 transmissions.",
    sourceCreator: "Ankit Doyla & Amit Khurana CN",
    sourceUrl: "https://www.youtube.com/watch?v=h4J04kSQqpY",
  },

  // ==================== 6. DBMS (3) ====================
  {
    id: "ytq-dbms-1",
    subjectId: "dbms",
    topicName: "B+ Tree Order: Internal Node vs Leaf Node",
    type: "NAT",
    marks: 2,
    confidence: 96,
    question:
      "A B+ tree uses block size B = 1024 B, search key K = 12 B, block pointer P_b = 8 B, and record pointer P_r = 10 B.\n• p = maximum order (block pointers) of an internal node.\n• m = maximum (key, record pointer) pairs in a leaf node (plus 1 next-leaf block pointer).\n\nCompute p + m.",
    correctAnswer: "97",
    explanation:
      "• Internal node: 8p + 12(p−1) ≤ 1024 ⇒ 20p ≤ 1036 ⇒ p = ⌊51.8⌋ = 51.\n• Leaf node: m(12+10) + 8 ≤ 1024 ⇒ 22m ≤ 1016 ⇒ m = ⌊46.18⌋ = 46.\n• Sum: 51 + 46 = 97.",
    sourceCreator: "GO Classes DBMS & GATE Wallah",
    sourceUrl: "https://www.youtube.com/watch?v=9sjuQ53IEtk",
  },
  {
    id: "ytq-dbms-2",
    subjectId: "dbms",
    topicName: "Blind-Write Schedule: Serializability, ACA & Strictness",
    type: "MSQ",
    marks: 2,
    confidence: 97,
    question:
      "Consider schedule S over T1, T2, T3 (Ci = commit of Ti):\nS:  R1(A), W2(A), W1(A), C2, W3(A), C1, C3.\n\nWhich of the following statements are TRUE?",
    options: [
      "S is conflict serializable.",
      "S is view serializable (view-equivalent to T1 → T2 → T3).",
      "S is cascadeless (ACA) and therefore recoverable.",
      "S is strict (and can be generated by Strict 2PL).",
    ],
    correctAnswer: ["B", "C"],
    explanation:
      "• (A) FALSE: R1(A)→W2(A) gives T1→T2; W2(A)→W1(A) gives T2→T1 (cycle!).\n• (B) TRUE: Only read R1(A) reads initial DB value; final write is W3(A). T1→T2→T3 matches both.\n• (C) TRUE: Zero dirty reads (nobody reads uncommitted writes) ⇒ trivially cascadeless & recoverable.\n• (D) FALSE: W1(A) overwrites uncommitted W2(A) before C2 ⇒ NOT strict.",
    sourceCreator: "GO Classes DBMS PYQs",
    sourceUrl: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHh3otU-TnAK-GkqrvvOO33C",
  },
  {
    id: "ytq-dbms-3",
    subjectId: "dbms",
    topicName: "Normalization: 3NF vs BCNF & Dependency Preservation",
    type: "MSQ",
    marks: 2,
    confidence: 97,
    question:
      "Consider R(A, B, C, D, E) with F = { AB→C, C→D, D→B, D→E }.\n\nWhich of the following statements are TRUE?",
    options: [
      "The highest normal form satisfied by R is 1NF (violates 2NF).",
      "The decomposition {R1(ABC), R2(CD), R3(DBE)} is lossless and dependency-preserving.",
      "In {R1(ABC), R2(CD), R3(DBE)}, every relation is in BCNF.",
      "The decomposition {R1(ABC), R2(CDE)} is lossless and dependency-preserving.",
    ],
    correctAnswer: ["A", "B"],
    explanation:
      "• Candidate keys: AB, AC, AD (prime={A,B,C,D}, non-prime={E}).\n• (A) TRUE: D→E is a partial dependency of non-prime E on D ⊂ AD ⇒ violates 2NF ⇒ highest NF is 1NF.\n• (B) TRUE: Lossless and preserves all FDs directly in R1, R2, R3.\n• (C) FALSE: R1(ABC) has implied FD C→B (via C→D→B), and C is NOT a superkey of R1 (so R1 is 3NF, NOT BCNF).\n• (D) FALSE: {ABC, CDE} loses D→B (D+ = {D,E} without B).",
    sourceCreator: "GO Classes DBMS & Amit Khurana",
    sourceUrl: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHh3otU-TnAK-GkqrvvOO33C",
  },

  // ==================== 7. MATH & DISCRETE (3) ====================
  {
    id: "ytq-math-1",
    subjectId: "math",
    topicName: "Polynomial Matrix Equation Without Symmetry",
    type: "MSQ",
    marks: 2,
    confidence: 97,
    question:
      "Let A be a 4×4 real matrix (not assumed symmetric) satisfying A² − 3A + 2I = 0 and tr(A) = 6.\n\nWhich of the following statements MUST be TRUE?",
    options: [
      "det(A) = 4.",
      "A is diagonalizable over ℝ.",
      "A must be a symmetric matrix.",
      "A⁵ = 31A − 30I.",
    ],
    correctAnswer: ["A", "B", "D"],
    explanation:
      "• Eigenvalues satisfy (λ−1)(λ−2)=0 ⇒ λ ∈ {1, 2}. With tr(A)=6 and size 4×4, eigenvalues are {1, 1, 2, 2}.\n• (A) TRUE: det(A) = 1·1·2·2 = 4.\n• (B) TRUE: Minimal polynomial divides (x−1)(x−2) with distinct linear factors ⇒ diagonalizable over ℝ.\n• (C) FALSE: Non-symmetric block matrix [[1,1],[0,2]] ⊕ [[1,1],[0,2]] is a counterexample.\n• (D) TRUE: x⁵ ≡ ax+b mod (x−1)(x−2): a+b=1, 2a+b=32 ⇒ a=31, b=−30 ⇒ A⁵ = 31A − 30I.",
    sourceCreator: "Shrenik Jain — Linear Algebra PYQs",
    sourceUrl: "https://www.youtube.com/watch?v=s2tR_1KKfgw",
  },
  {
    id: "ytq-math-2",
    subjectId: "math",
    topicName: "Generating Functions / Bounded Integer Solutions",
    type: "NAT",
    marks: 2,
    confidence: 95,
    question:
      "Find the number of integer solutions to:\nx₁ + x₂ + x₃ + x₄ = 18\nsubject to 1 ≤ x₁ ≤ 4,  0 ≤ x₂ ≤ 5,  x₃ ≥ 2,  x₄ ≥ 1.",
    correctAnswer: "264",
    explanation:
      "• Shift y₁=x₁−1 ∈ [0,3], y₂=x₂ ∈ [0,5], y₃=x₃−2 ≥ 0, y₄=x₄−1 ≥ 0 ⇒ y₁+y₂+y₃+y₄ = 14.\n• Coefficient of x¹⁴ in (1−x⁴)(1−x⁶)(1−x)⁻⁴ = C(17,3) − C(13,3) − C(11,3) + C(7,3) = 680 − 286 − 165 + 35 = 264.",
    sourceCreator: "GO Classes & GATE Wallah DM",
    sourceUrl: "https://www.youtube.com/watch?v=lGxqVKXG4Rc",
  },
  {
    id: "ytq-math-3",
    subjectId: "math",
    topicName: "Continuous Conditional Probability Over a Region",
    type: "NAT",
    marks: 2,
    confidence: 94,
    question:
      "Let X, Y be i.i.d. Uniform(0, 1). Compute the conditional probability:\nP( max(X, Y) ≤ 2·min(X, Y)  |  X + Y ≤ 1 )\nrounded to two decimal places.",
    correctAnswer: "0.33",
    explanation:
      "• B = {X+Y ≤ 1} is a triangle of area 1/2.\n• A = {Y/2 ≤ X ≤ 2Y} meets X+Y=1 at (2/3, 1/3) and (1/3, 2/3).\n• Area(A∩B) = (1/2)|(2/3)(2/3) − (1/3)(1/3)| = 1/6.\n• P(A|B) = (1/6)/(1/2) = 1/3 ≈ 0.33.",
    sourceCreator: "Vishal Soni — Engg Math One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=XEg9Dc3-12U",
  },

  // ==================== 8. TOC (3) ====================
  {
    id: "ytq-toc-1",
    subjectId: "toc",
    topicName: "Decidability, RE, co-RE & Rice's Theorem Traps",
    type: "MSQ",
    marks: 2,
    confidence: 98,
    question:
      "Over TM encodings ⟨M⟩ (Σ = {0,1}):\n• L₁ = {⟨M⟩ | M has ≤10 states and halts on ε within 100 steps}\n• L₂ = {⟨M⟩ | |L(M)| ≥ 3}\n• L₃ = {⟨M⟩ | L(M) is finite}\n• L₄ = {⟨M⟩ | ε ∈ L(M) and 1 ∉ L(M)}\n\nWhich of the following statements are TRUE?",
    options: [
      "L₁ is decidable (recursive).",
      "L₂ is undecidable, and L₂ is RE (Turing-recognizable).",
      "L₃ is undecidable, and L₃ is co-RE.",
      "L₄ is neither RE nor co-RE.",
    ],
    correctAnswer: ["A", "B", "D"],
    explanation:
      "• (A) TRUE: State count ≤10 is syntactic and 100-step simulation always halts.\n• (B) TRUE: Non-trivial semantic property (Rice ⇒ undecidable), but dovetailing accepts once 3 strings are found (RE).\n• (C) FALSE (classic trap!): Finiteness is NEITHER RE nor co-RE (Σ₂-complete).\n• (D) TRUE: Reduces both A_TM ≤_m L₄ and ¬A_TM ≤_m L₄ ⇒ neither RE nor co-RE.",
    sourceCreator: "GO Classes — Decidability & Rice",
    sourceUrl: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHiMGiPFIOPJG_ApL43JkILI",
  },
  {
    id: "ytq-toc-2",
    subjectId: "toc",
    topicName: "Myhill-Nerode Minimum DFA States (Hidden Regularity)",
    type: "NAT",
    marks: 2,
    confidence: 96,
    question:
      "Let Σ = {0,1} and L = { w ∈ {0,1}* | count(01 in w) = count(10 in w) }. What is the minimum number of states in a DFA accepting L?",
    correctAnswer: "5",
    explanation:
      "• Transitions 01 and 10 alternate, so count(01)=count(10) iff w = ε or first(w) = last(w) — L IS regular!\n• The 5 Myhill-Nerode classes are [ε] (acc), [0...0] (acc), [0...1] (rej), [1...0] (rej), [1...1] (acc).\n• Trap: forgetting ε needs its own state gives 4; exact minimum = 5.",
    sourceCreator: "Sanchit Jain TOC One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=gK_V_lzNQg8",
  },
  {
    id: "ytq-toc-3",
    subjectId: "toc",
    topicName: "Pumping Lemma Direction Trap & CFL Closure",
    type: "MSQ",
    marks: 2,
    confidence: 95,
    question:
      "Consider L = { aⁱ bʲ cᵏ | i, j, k ≥ 0, and if i = 1 then j = k }.\n\nWhich of the following statements are TRUE?",
    options: [
      "L is NOT a regular language.",
      "L is a context-free language (CFL).",
      "L satisfies the Pumping Lemma for Regular Languages with pumping length p = 2.",
      "L ∩ ab*c* is a regular language.",
    ],
    correctAnswer: ["A", "B", "C"],
    explanation:
      "• (A) TRUE & (D) FALSE: L ∩ ab*c* = {abⁿcⁿ | n ≥ 0}, which is NOT regular.\n• (B) TRUE: L = ({ε} ∪ a²a*)b*c* ∪ {abⁿcⁿ} is a union of regular + CFL ⇒ CFL.\n• (C) TRUE: Pumping Lemma is necessary, NOT sufficient! With p=2, every string |s| ≥ 2 pumps cleanly (for i=1 choose y=a; for i=0 pump first b/c; for i=2 choose y=a²; for i≥3 choose y=a).",
    sourceCreator: "Amit Khurana TOC",
    sourceUrl: "https://www.youtube.com/playlist?list=PLC36xJgs4dxGvebewU4z2CZYo-8nB93E7",
  },

  // ==================== 9. COMPILER DESIGN (3) ====================
  {
    id: "ytq-cd-1",
    subjectId: "cd",
    topicName: "CLR(1) vs LALR(1) vs SLR(1) Conflict Analysis",
    type: "MSQ",
    marks: 2,
    confidence: 97,
    question:
      "Consider grammar G:\nS → Aa | bAc | Bc | bBa,   A → d,   B → d.\n\nWhich of the following statements are TRUE?",
    options: [
      "G is ambiguous.",
      "G is CLR(1).",
      "G is LALR(1).",
      "Merging identical-core CLR(1) states introduces a Reduce–Reduce conflict (13 CLR → 12 LALR states).",
    ],
    correctAnswer: ["B", "D"],
    explanation:
      "• (A) FALSE: L(G) = {da, bdc, dc, bda} has unique parse trees.\n• (B) TRUE: CLR(1) separates {[A→d•, a], [B→d•, c]} from {[A→d•, c], [B→d•, a]} → 13 states, 0 conflicts.\n• (C) FALSE & (D) TRUE: Merging those two identical-core states yields 12 LALR(1) states with 2 RR conflicts (on 'a' and 'c').",
    sourceCreator: "GO Classes CD Marathon",
    sourceUrl: "https://www.youtube.com/watch?v=fjygOTLfpAw",
  },
  {
    id: "ytq-cd-2",
    subjectId: "cd",
    topicName: "Live Variable Analysis & Register Allocation",
    type: "NAT",
    marks: 2,
    confidence: 96,
    question:
      "Consider this CFG:\n• B1: a=1; b=2; → {B2}\n• B2: c=a+b; d=c−a; → {B3, B4}\n• B3: b=d+1; a=b−c; → {B2}\n• B4: return a+d; → ∅\n\nFind: |LiveIn[B2]| + |LiveOut[B2]| + (minimum registers via graph coloring).",
    correctAnswer: "8",
    explanation:
      "• Backward fixed point: B4: In={a,d}, Out=∅ | B3: In={c,d}, Out={a,b} | B2: In={a,b}, Out={a,c,d} | B1: In=∅, Out={a,b}.\n• Interference graph clique {a,c,d} needs 3 registers (b & d share R2).\n• Sum = 2 + 3 + 3 = 8.",
    sourceCreator: "GO Classes CD Marathon",
    sourceUrl: "https://www.youtube.com/watch?v=fjygOTLfpAw",
  },
  {
    id: "ytq-cd-3",
    subjectId: "cd",
    topicName: "SDT Precedence & Associativity Evaluation",
    type: "NAT",
    marks: 2,
    confidence: 95,
    question:
      "Given SDD:\nE → E₁ − T  { E.val = E₁.val − T.val }  |  T\nT → F # T₁  { T.val = 2·F.val + T₁.val }  |  F\nF → num  { F.val = num.lexval }\n\nCompute E.val for:  10 − 2 # 3 # 1 − 4 # 2",
    correctAnswer: "-11",
    explanation:
      "• '#' has higher precedence and is right-associative; '−' is left-associative.\n• Grouping: (10 − (2 # (3 # 1))) − (4 # 2).\n• 3#1 = 7 → 2#7 = 11 → 4#2 = 10 → (10 − 11) − 10 = −11.",
    sourceCreator: "GATE Wallah CD One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=PyACgqO2U8k",
  },

  // ==================== 10. DIGITAL LOGIC (3) ====================
  {
    id: "ytq-digital-1",
    subjectId: "digital",
    topicName: "3-Bit Synchronous Circuit With Lockout Cycle",
    type: "NAT",
    marks: 2,
    confidence: 96,
    question:
      "A 3-FF positive-edge synchronous circuit has:\nD₂ = Q₁ ⊕ Q₂,   D₁ = Q₀·Q₂',   D₀ = Q₀' + Q₂·Q₁.\nStarting at Q₂Q₁Q₀ = 000, what is the decimal value of the state after 25 clock pulses?",
    correctAnswer: "5",
    explanation:
      "• Trace: 000(0) → 001(1) → 010(2) → 101(5) → 100(4) → 101(5)...\n• For t ≥ 3: odd t ⇒ 5, even t ⇒ 4.\n• t = 25 is odd ⇒ state is 101 = 5.",
    sourceCreator: "GO Classes Sequential & GATE Wallah DL",
    sourceUrl: "https://www.youtube.com/playlist?list=PLIPZ2_p3RNHjd6P9g6XoUm8E33CsUBqDv",
  },
  {
    id: "ytq-digital-2",
    subjectId: "digital",
    topicName: "Flip-Flop Timing & Positive Clock Skew Trap",
    type: "MSQ",
    marks: 2,
    confidence: 96,
    question:
      "Two D FFs connect as FF1 → Comb → FF2 with t_cq(min/max)=2/5 ns, t_comb(min/max)=3/12 ns, t_su=3 ns, t_h=4 ns, skew δ = t_clk2 − t_clk1.\n\nWhich statements are TRUE?",
    options: [
      "For δ = +2 ns, T_min = 18 ns with NO hold violation.",
      "For δ = +2 ns, there is a 1 ns hold violation (cannot be fixed by lowering clock speed).",
      "Max positive skew without hold violation is +1 ns (giving T_min = 19 ns).",
      "For δ = −2 ns, there is no hold violation and T_min = 22 ns.",
    ],
    correctAnswer: ["B", "C", "D"],
    explanation:
      "• Setup: T_min = 5 + 12 + 3 − δ = 20 − δ.\n• Hold: 2 + 3 ≥ 4 + δ ⇒ δ ≤ +1 ns.\n• At δ=+2 ns: T_min=18 ns, BUT 5 < 6 ⇒ 1 ns hold violation! (A FALSE, B TRUE).\n• At δ=+1 ns: hold passes, T_min=19 ns (C TRUE). At δ=−2 ns: hold passes, T_min=22 ns (D TRUE).",
    sourceCreator: "GATE Wallah DL One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=neohkz23NXA",
  },
  {
    id: "ytq-digital-3",
    subjectId: "digital",
    topicName: "K-Map / Don't-Care EPI Trap & Static-1 Hazards",
    type: "MSQ",
    marks: 2,
    confidence: 95,
    question:
      "Consider f(A,B,C,D) = ∑m(0,1,2,5,6,7,8,9,10,14) + ∑d(3,15).\n\nWhich statements are TRUE?",
    options: [
      "There are exactly 2 Essential Prime Implicants (EPIs): B'C' and A'D.",
      "BC is an EPI because it uniquely covers 15.",
      "The unique minimal SOP is B'C' + A'D + CD'.",
      "The minimal SOP has Static-1 hazards on pairs (0,2), (6,7), and (8,10).",
    ],
    correctAnswer: ["A", "C", "D"],
    explanation:
      "• (A) TRUE: B'C' uniquely covers m(9); A'D uniquely covers m(5).\n• (B) FALSE: d(15) is a don't-care, NEVER required — so BC is NOT an EPI!\n• (C) TRUE: Uncovered {2,6,10,14} is uniquely minimized by CD'.\n• (D) TRUE: Adjacent pairs (0,2), (8,10), and (6,7) span different implicants ⇒ Static-1 hazards.",
    sourceCreator: "GeeksforGeeks GATE 2027 DL",
    sourceUrl: "https://www.youtube.com/watch?v=NzM8iCKrhdg",
  },

  // ==================== 11. GENERAL APTITUDE (3) ====================
  {
    id: "ytq-apt-1",
    subjectId: "aptitude",
    topicName: "Conditional Dice Probability (Reduced Sample Space)",
    type: "MCQ",
    marks: 2,
    confidence: 95,
    question:
      "Two fair 6-sided dice are rolled. Given that the PRODUCT of the two numbers is divisible by 6, what is the probability that at least one die shows a 6?",
    options: ["11/36", "11/15", "2/3", "1/3"],
    correctAnswer: "B",
    explanation:
      "• Pairs with at least one 6: 6 + 6 − 1 = 11.\n• Pairs with NO 6 whose product is divisible by 6: (2,3), (3,2), (3,4), (4,3) = 4 pairs.\n• Reduced sample space = 11 + 4 = 15 ⇒ P = 11/15.",
    sourceCreator: "Shrenik Jain — Aptitude PYQs",
    sourceUrl: "https://www.youtube.com/watch?v=6L82X2ujlG0",
  },
  {
    id: "ytq-apt-2",
    subjectId: "aptitude",
    topicName: "Circular Track Opposite-Direction Meeting Points",
    type: "NAT",
    marks: 2,
    confidence: 95,
    question:
      "Runners A and B start simultaneously from diametrically opposite points on a 600 m circular track, running in opposite directions at 5 m/s and 3 m/s. Let T be the time (in s) of their 4th meeting, and K be the total number of distinct meeting points on the track.\nCompute T + K.",
    correctAnswer: "270.5",
    explanation:
      "• Relative speed = 5 + 3 = 8 m/s. Initial gap = 300 m ⇒ t₁ = 300/8 = 37.5 s.\n• Every next meeting is 600/8 = 75 s later ⇒ T = 37.5 + 3(75) = 262.5 s.\n• Since gcd(5,3)=1, opposite directions give K = 5 + 3 = 8 distinct points.\n• T + K = 262.5 + 8 = 270.5.",
    sourceCreator: "Shrenik Jain — 5h Aptitude Marathon",
    sourceUrl: "https://www.youtube.com/watch?v=g_V2g2X-ZkI",
  },
  {
    id: "ytq-apt-3",
    subjectId: "aptitude",
    topicName: "Modulo 100 & Euler Totient Coprimality Trap",
    type: "NAT",
    marks: 2,
    confidence: 94,
    question:
      "What is the remainder when 7²⁰²⁶ + 5²⁰²⁶ is divided by 100?",
    correctAnswer: "74",
    explanation:
      "• 7⁴ = 2401 ≡ 1 (mod 100). Since 2026 ≡ 2 (mod 4), 7²⁰²⁶ ≡ 7² = 49 (mod 100).\n• Trap: gcd(5, 100) ≠ 1 so Euler's theorem doesn't apply! For all k ≥ 2, 5ᵏ ≡ 25 (mod 100).\n• Sum: (49 + 25) mod 100 = 74.",
    sourceCreator: "GATE Wallah Aptitude One-Shot",
    sourceUrl: "https://www.youtube.com/watch?v=U0BaiyNPTik",
  },
];
