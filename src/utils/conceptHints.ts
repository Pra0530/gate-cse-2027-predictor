import type { SubjectId } from "../data/gateData";

const KEYWORD_HINTS: Array<{ match: RegExp; hint: string }> = [
  // Algorithms & Graphs
  {
    match: /dijkstra|shortest path|bellman|floyd/i,
    hint: "Shortest Paths: Dijkstra works only with non-negative weights (O((V+E) log V) with min-heap). Use Bellman-Ford (O(VE)) for negative edges/cycle detection, and Floyd-Warshall (O(V³)) for all-pairs.",
  },
  {
    match: /mst|prim|kruskal|spanning tree/i,
    hint: "MST: A connected graph with V vertices has V−1 edges in its MST. Cut & cycle properties guarantee uniqueness when all edge weights are distinct.",
  },
  {
    match: /bfs|dfs|topological|strongly connected|graph/i,
    hint: "Graph Traversal: BFS finds shortest paths in unweighted graphs (O(V+E)). Topological sort exists iff the directed graph is a DAG; DFS back-edges detect cycles.",
  },
  {
    match: /recurrence|master|asymptotic|complexity|big-o|divide/i,
    hint: "Recurrences: Apply Master Theorem T(n) = aT(n/b) + f(n) by comparing f(n) with n^(log_b a). Watch out for the log-factor case (Case 2)!",
  },
  {
    match: /dynamic programming|dp|knapsack|lcs|matrix chain/i,
    hint: "Dynamic Programming: Write the recurrence relation and base cases first, check optimal substructure & overlapping subproblems, then count table states × transition cost.",
  },
  {
    match: /greedy|huffman|activity|fractional/i,
    hint: "Greedy: Verify the greedy-choice property (sorting by finish time for interval scheduling, lowest frequencies first for Huffman coding). Double-check 0/1 vs fractional knapsack!",
  },
  // Operating Systems
  {
    match: /virtual memory|tlb|page table|paging|demand/i,
    hint: "Virtual Memory & TLB: EMAT = h(t_TLB + t_mem) + (1−h)(t_TLB + (k+1)t_mem) for a k-level page table. Remember: Page Table entries = Virtual Address Space / Page Size.",
  },
  {
    match: /page replacement|lru|fifo|optimal|belady/i,
    hint: "Page Replacement: Trace frames step-by-step and watch for Belady's anomaly (only in FIFO, never in LRU or Optimal stack algorithms).",
  },
  {
    match: /cpu scheduling|fcfs|sjf|srtf|round robin|priority/i,
    hint: "CPU Scheduling: Draw the Gantt chart carefully! TAT = Completion − Arrival, Waiting = TAT − Burst. Check whether preemption happens on tie-breaks.",
  },
  {
    match: /deadlock|banker|resource allocation/i,
    hint: "Deadlocks: Need = Max − Allocation. With m identical resources and n processes needing max k each, deadlock-free minimum is n(k−1) + 1.",
  },
  {
    match: /semaphore|synchronization|mutex|critical|fork|process/i,
    hint: "Sync & Processes: P()/wait decrements first and blocks if < 0; V()/signal increments and wakes one waiter. Remember `n` consecutive `fork()` calls create 2^n total processes.",
  },
  // Computer Networks
  {
    match: /subnet|cidr|ipv4|ipv6|ip address|routing/i,
    hint: "Subnetting/CIDR: Host bits = 32 − prefix; usable hosts = 2^h − 2 (subtract network & broadcast). Check longest-prefix match for routing tables!",
  },
  {
    match: /sliding window|go-back-n|selective repeat|stop-and-wait|efficiency/i,
    hint: "Sliding Window: Efficiency η = N / (1 + 2a) capped at 1, where a = T_prop / T_trans. Sequence bits: GBN needs W_s = 2^k − 1; SR needs W_s = W_r = 2^(k−1).",
  },
  {
    match: /csma|aloha|mac|ethernet|backoff/i,
    hint: "MAC Protocols: For CSMA/CD, require L/B ≥ 2 × (d/v) (T_trans ≥ 2·T_prop). Pure ALOHA max = 18.4% (1/2e); Slotted ALOHA max = 36.8% (1/e).",
  },
  {
    match: /tcp|congestion|cwnd|rtt|transmission|delay/i,
    hint: "TCP & Delays: T_trans = L/B, T_prop = d/v. In TCP congestion avoidance cwnd grows by +1 MSS per RTT; on timeout ssthresh = cwnd/2 and cwnd resets to 1 MSS.",
  },
  // DBMS
  {
    match: /sql|group by|having|join|query|relational algebra/i,
    hint: "SQL & Relational Algebra: WHERE filters rows BEFORE grouping; HAVING filters groups AFTER aggregation. Watch NULL semantics in COUNT(*) vs COUNT(col) and NOT IN!",
  },
  {
    match: /normal|bcnf|3nf|2nf|functional depend|candidate key|minimal cover/i,
    hint: "Normalization: A key must be closed to all attributes (X+ = R). BCNF requires X to be a superkey for every non-trivial X→Y; 3NF allows Y to be prime.",
  },
  {
    match: /b\+? tree|index|block|file/i,
    hint: "B/B+ Trees: Order p fits p block pointers and (p−1) keys: p·P_b + (p−1)·K ≤ Block Size. Remember leaf nodes hold data/record pointers in B+ trees.",
  },
  {
    match: /serializab|conflict|transaction|concurrency|2pl|recover/i,
    hint: "Transactions: Build the precedence graph for conflicting ops (RW, WR, WW on same item by different txns). Conflict-serializable iff the graph is acyclic!",
  },
  // Math & Discrete
  {
    match: /matrix|eigen|lu decomposition|rank|determinant|linear/i,
    hint: "Linear Algebra: Sum of eigenvalues = trace(A); product of eigenvalues = det(A). Rank(A) + Nullity(A) = number of columns.",
  },
  {
    match: /probability|bayes|distribution|expectation|variance/i,
    hint: "Probability: Check independence vs mutual exclusivity. For E[X] use linearity E[X+Y] = E[X]+E[Y] even when dependent! Var(X) = E[X²] − (E[X])².",
  },
  {
    match: /planar|euler|chromatic|graph theory|handshak|combinator|permut/i,
    hint: "Discrete Graph/Combinatorics: Handshaking Σdeg = 2|E|. Planar connected graph: |V| − |E| + |F| = 2 and |E| ≤ 3|V| − 6 (simple, |V|≥3).",
  },
  // COA
  {
    match: /cache|hit|miss|associative|direct map|amat/i,
    hint: "Cache Mapping: Split address into [Tag | Index | Offset]. Offset = log2(Block Size); Index = log2(#Sets). AMAT = t_hit + miss_rate × miss_penalty.",
  },
  {
    match: /pipeline|hazard|speedup|cpi|stall/i,
    hint: "Pipelining: Speedup = T_non-pipe / T_pipe; CPI_actual = 1 + Stall cycles/instr. Check forwarding paths for RAW load-use hazards (usually 1 stall).",
  },
  {
    match: /ieee|floating|booth|2's complement|addressing/i,
    hint: "IEEE 754 Single Precision: 1 sign, 8 biased exponent (bias = 127), 23 mantissa bits. Value = (−1)^s × (1.M) × 2^(E−127).",
  },
  // TOC
  {
    match: /dfa|nfa|finite automata|regular|pumping|myhill/i,
    hint: "Regular Languages: Count distinguishable equivalence classes (Myhill-Nerode) for minimum DFA states. Regular languages are closed under union, intersection, complement & reversal.",
  },
  {
    match: /cfg|context-free|pda|ambigu|chomsky|cyk/i,
    hint: "CFG & CFL: CFLs are closed under union, concat, Kleene star — NOT closed under intersection or complement (though CFL ∩ Regular = CFL!).",
  },
  {
    match: /decidab|undecidab|turing|rice|halting|reduction/i,
    hint: "Decidability: Check Rice's Theorem for non-trivial semantic properties of RE languages (undecidable). Membership/emptiness/finiteness are decidable for CFLs, NOT equivalence!",
  },
  // Compiler Design
  {
    match: /first|follow|ll\(1\)|top-down|parsing/i,
    hint: "LL(1) Parsing: Grammar must be non-left-recursive and left-factored. If A→α|β and ε∈FIRST(α), verify FIRST(β) ∩ FOLLOW(A) = ∅.",
  },
  {
    match: /lr\(|slr|lalr|clr|bottom-up|shift|reduce/i,
    hint: "LR Parsers: Inclusion order is LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1). LALR merges states with identical core items (may add reduce-reduce, never shift-reduce conflicts).",
  },
  {
    match: /syntax|sdt|live|basic block|three-address|dag/i,
    hint: "SDT & Optimization: S-attributed uses only synthesized attributes (works with bottom-up LR). Count leaders carefully to partition basic blocks.",
  },
  // Digital Logic
  {
    match: /boolean|k-map|minterm|implicant|logic gate|sop|pos/i,
    hint: "Boolean & K-Map: Group largest powers of 2 (including don't-cares only to enlarge groups). Essential prime implicants must cover at least one unique minterm.",
  },
  {
    match: /number system|complement|radix|base|binary|hex/i,
    hint: "Number Systems: Signed n-bit 2's complement range is −2^(n−1) to +2^(n−1) − 1. Convert bases using polynomial expansion carefully!",
  },
  {
    match: /flip-flop|counter|sequential|mux|decoder|latch|state/i,
    hint: "Sequential & MUX: Write the characteristic table (JK: Q+ = JQ'+K'Q, T: Q⊕T, D: D). A 2^n:1 MUX implements any (n+1)-variable Boolean function!",
  },
  // C & DS
  {
    match: /tree|bst|avl|heap|traversal|binary/i,
    hint: "Trees & Heaps: Inorder of a BST is sorted. Preorder+Inorder (or Postorder+Inorder) uniquely defines a binary tree. Max-heap insertion/delete takes O(log n).",
  },
  {
    match: /pointer|array|recursion|parameter|static|scope|c prog/i,
    hint: "C & Recursion: Trace activation records on the call stack! Watch `static` variables (retain values across calls) and operator precedence/pointer arithmetic scaled by sizeof(type).",
  },
  {
    match: /hash|stack|queue|linked list/i,
    hint: "Stacks/Queues/Hashing: Linear probing suffers primary clustering; double hashing uses h(k,i) = (h1(k) + i·h2(k)) mod m to avoid clustering.",
  },
];

const SUBJECT_FALLBACK_HINTS: Record<SubjectId, string> = {
  aptitude:
    "Test small boundary values, simplify ratios before expanding, and eliminate extreme distractors carefully.",
  math:
    "Write down the governing theorem (eigenvalues, Bayes, Euler, or pigeonhole) and check edge cases (0, 1, singular matrices).",
  digital:
    "Reduce algebraically or map onto a K-map, double-check active-low complements and bit ordering (MSB vs LSB).",
  coa:
    "Track units strictly (bits vs bytes, ns vs cycles) and draw the address split or pipeline stage timing chart.",
  pds:
    "Hand-trace the first 3 iterations/recursive calls on paper, tracking static state, pointers, and pointer-size scaling.",
  algo:
    "Identify the exact paradigm (Graph, Greedy, DP, or D&C), write its recurrence/invariant, and test on a tiny counterexample.",
  toc:
    "Try building a 3–4 state counterexample automaton or apply closure properties before assuming decidability.",
  cd:
    "Trace FIRST/FOLLOW sets or LR item closures systematically and watch for ε-productions causing conflicts.",
  os:
    "Sketch the timeline/Gantt chart or resource graph, and double-check byte-to-page conversions and TLB hit/miss paths.",
  dbms:
    "Compute attribute closures (X+) step by step, check NULL/duplicate behavior in SQL, and draw the precedence graph.",
  cn:
    "Keep bits vs bytes and Mbps vs MB/s straight! Check RTT = 2 × T_prop and boundary addresses (network/broadcast).",
};

export function getConceptHint(topicName: string, subjectId: SubjectId): string {
  for (const item of KEYWORD_HINTS) {
    if (item.match.test(topicName)) {
      return item.hint;
    }
  }
  return SUBJECT_FALLBACK_HINTS[subjectId] || "Break the problem down step-by-step and double-check boundary conditions!";
}
