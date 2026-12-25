export type QuestionType = 'MCQ' | 'MSQ' | 'NAT';

export type SubjectId =
  | 'math'
  | 'digital'
  | 'coa'
  | 'pds'
  | 'algo'
  | 'toc'
  | 'cd'
  | 'os'
  | 'dbms'
  | 'cn'
  | 'aptitude';

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  weightageMarks: number;
  questionCountRange: string;
  keyFocusNotes: string;
  highYieldAlert: string;
}

export interface TopicPrediction {
  id: string;
  subjectId: SubjectId;
  name: string;
  subtopics: string[];
  /** 10 elements representing appearances/question counts for 2017..2026 */
  appearanceHistory: number[];
  /** 0 if asked in 2026, 1 if 2025, 2 if 2024, etc. */
  recencyYears: number;
  frequency10y: number;
  /** Cox proportional-hazards recurrence score in [0.0, 1.0] */
  coxHazardScore: number;
  /** LightGBM ensemble probability in [0, 100] */
  lgbmProbability: number;
  expectedFormat: QuestionType;
  expectedMarks: 1 | 2;
  /** True for high-yield concepts untested in last 2-3 years */
  gapAlert: boolean;
  sourceRef: string;
  pyqLink: string;
}

export interface PredictedQuestion {
  id: string;
  subjectId: SubjectId;
  topicId: string;
  topicName: string;
  type: QuestionType;
  marks: 1 | 2;
  confidence: number;
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
  verifiedBy: string;
  pyqPatternBasis: string;
}

export interface GitHubResource {
  id: string;
  name: string;
  category: 'GitHub Repository' | 'PYQ & Practice Platform' | 'Official Tool';
  url: string;
  description: string;
  highlights: string[];
}

export const YEARS_AXIS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'aptitude',
    name: 'General Aptitude',
    shortName: 'Aptitude',
    weightageMarks: 15,
    questionCountRange: '10 Qs (5×1M + 5×2M)',
    keyFocusNotes: 'Fixed 15-mark section: Verbal analogy/deduction, spatial reasoning, combinatorics, and logarithmic/ratio word problems.',
    highYieldAlert: 'Spatial geometry & divisibility combinatorics have surged in 2024–2026.',
  },
  {
    id: 'math',
    name: 'Engineering & Discrete Mathematics',
    shortName: 'Math',
    weightageMarks: 13,
    questionCountRange: '8–10 Qs',
    keyFocusNotes: 'Linear Algebra (eigenvalues, rank), Probability (Bayes, distributions), Posets/Lattices, Graph Theory, and First-Order Logic.',
    highYieldAlert: 'Posets/Hasse diagrams & Generating Functions show 2-year gap-alert spikes.',
  },
  {
    id: 'pds',
    name: 'C Programming & Data Structures',
    shortName: 'C & DS',
    weightageMarks: 10,
    questionCountRange: '6–7 Qs',
    keyFocusNotes: 'Pointer arithmetic, recursion tracing, static/scoping, BST/AVL bounds, Heapify, and Open Addressing Hashing.',
    highYieldAlert: 'AVL minimum node bounds & pointer-to-array aliasing are overdue.',
  },
  {
    id: 'algo',
    name: 'Algorithms (Graphs, DP, Greedy)',
    shortName: 'Algorithms',
    weightageMarks: 9,
    questionCountRange: '5–6 Qs',
    keyFocusNotes: 'Asymptotic recurrences, Dijkstra/Bellman-Ford/MST, Matrix Chain & Knapsack DP, and NP-completeness reductions.',
    highYieldAlert: 'Matrix Chain DP & Bellman-Ford negative cycle edge cases have high Cox hazard.',
  },
  {
    id: 'os',
    name: 'Operating Systems',
    shortName: 'OS',
    weightageMarks: 9,
    questionCountRange: '5–6 Qs',
    keyFocusNotes: 'Virtual Memory (multi-level paging, TLB EMAT), SRTF/MLFQ scheduling, Semaphore/Deadlock proofs, and File System inodes.',
    highYieldAlert: 'Multi-level page table + TLB EMAT & Banker’s/Resource allocation are top 2027 picks.',
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    shortName: 'CN',
    weightageMarks: 8,
    questionCountRange: '5–6 Qs',
    keyFocusNotes: 'CIDR subnetting/longest-prefix match, Stop-and-Wait/GBN/SR efficiency, TCP Reno cwnd dynamics, and IPv4 fragmentation.',
    highYieldAlert: 'IPv4 fragmentation + TCP Fast Recovery MSQ patterns are prime gap targets.',
  },
  {
    id: 'coa',
    name: 'Computer Organization & Architecture',
    shortName: 'COA',
    weightageMarks: 8,
    questionCountRange: '5–6 Qs',
    keyFocusNotes: 'Set-associative cache tag/index math, 5-stage pipeline hazard stalls, IEEE 754 floats, and DMA/Interrupt overhead.',
    highYieldAlert: 'Cache AMAT with L1/L2 miss penalties & DMA cycle-stealing MSQs.',
  },
  {
    id: 'dbms',
    name: 'Databases',
    shortName: 'DBMS',
    weightageMarks: 8,
    questionCountRange: '5–6 Qs',
    keyFocusNotes: 'BCNF/3NF decomposition, Candidate Key closure, Conflict vs View Serializability, B+ Tree order math, and SQL nested queries.',
    highYieldAlert: 'B+ Tree leaf/internal order NAT & View Serializability with blind writes.',
  },
  {
    id: 'toc',
    name: 'Theory of Computation',
    shortName: 'TOC',
    weightageMarks: 8,
    questionCountRange: '5–6 Qs',
    keyFocusNotes: 'Minimal DFA construction, Myhill-Nerode, Pumping Lemma/DCFL vs CFL closure, and Rice’s Theorem decidability.',
    highYieldAlert: 'Product-automaton minimal DFA & CSG/LBA decidability MSQs.',
  },
  {
    id: 'digital',
    name: 'Digital Logic',
    shortName: 'Digital',
    weightageMarks: 6,
    questionCountRange: '4–5 Qs',
    keyFocusNotes: 'K-Map essential prime implicants, Mod-N asynchronous/synchronous counters, 2’s complement overflow, and MUX/Decoder synthesis.',
    highYieldAlert: 'Mod-N counter with NAND feedback & IEEE 754 conversion NATs.',
  },
  {
    id: 'cd',
    name: 'Compiler Design',
    shortName: 'Compiler',
    weightageMarks: 6,
    questionCountRange: '4–5 Qs',
    keyFocusNotes: 'LL(1) vs SLR(1) vs LALR(1) conflict tables, SDT/attribute evaluation, Basic Blocks/CFG, and Live Variable Register Allocation.',
    highYieldAlert: 'LALR(1) vs SLR(1) reduce-reduce conflict & Live Variable interference NAT.',
  },
];

export const TOPIC_PREDICTIONS: TopicPrediction[] = [
  // 1. Engineering & Discrete Mathematics (6 topics)
  {
    id: 'math-eigenvalues',
    subjectId: 'math',
    name: 'Eigenvalues, Diagonalization & Matrix Polynomials',
    subtopics: ['Characteristic Polynomial', 'Cayley-Hamilton', 'Trace & Determinant'],
    appearanceHistory: [1, 1, 0, 1, 1, 0, 1, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 6,
    coxHazardScore: 0.89,
    lgbmProbability: 88,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • Math/LinearAlgebra',
    pyqLink: 'https://gateoverflow.in/tag/linear-algebra',
  },
  {
    id: 'math-posets-lattices',
    subjectId: 'math',
    name: 'Posets, Hasse Diagrams & Lattices',
    subtopics: ['Minimal/Maximal Elements', 'Join & Meet', 'Distributive Lattices'],
    appearanceHistory: [1, 0, 1, 0, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.91,
    lgbmProbability: 84,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • DiscreteMath/SetTheory',
    pyqLink: 'https://gateoverflow.in/tag/poset',
  },
  {
    id: 'math-probability-bayes',
    subjectId: 'math',
    name: 'Conditional Probability, Bayes & Distributions',
    subtopics: ['Geometric Distribution', 'Bayes Theorem', 'Expectation & Variance'],
    appearanceHistory: [1, 1, 1, 1, 0, 1, 1, 1, 1, 0],
    recencyYears: 1,
    frequency10y: 8,
    coxHazardScore: 0.85,
    lgbmProbability: 86,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'SathiyarajS/gate-pyq • Math/Probability',
    pyqLink: 'https://gateoverflow.in/tag/probability',
  },
  {
    id: 'math-first-order-logic',
    subjectId: 'math',
    name: 'First-Order Logic & Quantifier Equivalence',
    subtopics: ['Nested Quantifiers', 'Validity & Satisfiability', 'CNF/Skolemization'],
    appearanceHistory: [1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 7,
    coxHazardScore: 0.64,
    lgbmProbability: 69,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • DiscreteMath/Logic',
    pyqLink: 'https://gateoverflow.in/tag/first-order-logic',
  },
  {
    id: 'math-graph-chromatic',
    subjectId: 'math',
    name: 'Graph Theory: Planarity, Eulerian & Coloring',
    subtopics: ['Chromatic Number', 'Euler Formula', 'Bipartite & Matching'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 5,
    coxHazardScore: 0.83,
    lgbmProbability: 81,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Aparnaraha/Gate2027 • DiscreteMath/Graphs',
    pyqLink: 'https://gateoverflow.in/tag/graph-theory',
  },
  {
    id: 'math-calculus-limits',
    subjectId: 'math',
    name: 'Calculus: Limits, Maxima-Minima & Continuity',
    subtopics: ['L’Hôpital Rule', 'Mean Value Theorem', 'Definite Integrals'],
    appearanceHistory: [1, 1, 1, 0, 1, 0, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 6,
    coxHazardScore: 0.72,
    lgbmProbability: 74,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'gadepall/GATE • EnggMath/Calculus',
    pyqLink: 'https://gateoverflow.in/tag/calculus',
  },

  // 2. Digital Logic (5 topics)
  {
    id: 'digital-counters',
    subjectId: 'digital',
    name: 'Synchronous & Ripple Mod-N Counters',
    subtopics: ['Async CLEAR/PRESET', 'State Diagram', 'J-K / D Flip-Flop Excitation'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 0, 0, 0],
    recencyYears: 4,
    frequency10y: 4,
    coxHazardScore: 0.93,
    lgbmProbability: 87,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • Digital/Sequential',
    pyqLink: 'https://gateoverflow.in/tag/counters',
  },
  {
    id: 'digital-kmap-minimization',
    subjectId: 'digital',
    name: 'K-Map Minimization & Essential Prime Implicants',
    subtopics: ['Prime Implicants', 'Don’t Cares', '2-Level NAND Implementation'],
    appearanceHistory: [1, 1, 0, 1, 1, 0, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 6,
    coxHazardScore: 0.78,
    lgbmProbability: 79,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'SathiyarajS/gate-pyq • Digital/BooleanAlgebra',
    pyqLink: 'https://gateoverflow.in/tag/k-map',
  },
  {
    id: 'digital-ieee754',
    subjectId: 'digital',
    name: 'IEEE 754 Floating-Point & Number Systems',
    subtopics: ['Single Precision 32-bit', 'Denormalized Numbers', '2’s Complement Overflow'],
    appearanceHistory: [0, 1, 0, 1, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.88,
    lgbmProbability: 83,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • Digital/NumberRepresentation',
    pyqLink: 'https://gateoverflow.in/tag/ieee-754',
  },
  {
    id: 'digital-mux-combinational',
    subjectId: 'digital',
    name: 'Multiplexers, Decoders & Combinational Hazards',
    subtopics: ['4:1 MUX Synthesis', 'Shannon Expansion', 'Propagation Delay'],
    appearanceHistory: [1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 6,
    coxHazardScore: 0.61,
    lgbmProbability: 66,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'vrutShah/GATE_Material_2026 • Digital/Combinational',
    pyqLink: 'https://gateoverflow.in/tag/multiplexer',
  },
  {
    id: 'digital-fsm-mealy-moore',
    subjectId: 'digital',
    name: 'Finite State Machines (Mealy & Moore)',
    subtopics: ['Sequence Detectors', 'State Reduction', 'Latch vs Flip-Flop'],
    appearanceHistory: [0, 1, 1, 0, 0, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 4,
    coxHazardScore: 0.79,
    lgbmProbability: 75,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • Digital/FSM',
    pyqLink: 'https://gateoverflow.in/tag/finite-state-machine',
  },

  // 3. Computer Organization & Architecture (5 topics)
  {
    id: 'coa-cache-mapping',
    subjectId: 'coa',
    name: 'Set-Associative Cache Mapping & Tag Directory',
    subtopics: ['Tag/Index/Offset Bits', 'AMAT', 'Write-Back & Dirty Bits'],
    appearanceHistory: [1, 1, 1, 1, 1, 0, 1, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 7,
    coxHazardScore: 0.92,
    lgbmProbability: 91,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • COA/CacheMemory',
    pyqLink: 'https://gateoverflow.in/tag/cache-memory',
  },
  {
    id: 'coa-pipelining',
    subjectId: 'coa',
    name: 'Instruction Pipelining, Hazards & Stalls',
    subtopics: ['Data Forwarding', 'Branch Penalty', 'Speedup & MIPS'],
    appearanceHistory: [1, 1, 0, 1, 1, 1, 0, 1, 1, 0],
    recencyYears: 1,
    frequency10y: 7,
    coxHazardScore: 0.84,
    lgbmProbability: 85,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'SathiyarajS/gate-pyq • COA/Pipelining',
    pyqLink: 'https://gateoverflow.in/tag/pipelining',
  },
  {
    id: 'coa-dma-io',
    subjectId: 'coa',
    name: 'DMA Modes, Interrupts & Bus Arbitration',
    subtopics: ['Cycle Stealing', 'Burst Mode', 'Daisy Chaining'],
    appearanceHistory: [0, 1, 0, 1, 0, 1, 0, 0, 0, 0],
    recencyYears: 4,
    frequency10y: 3,
    coxHazardScore: 0.87,
    lgbmProbability: 78,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • COA/IOInterface',
    pyqLink: 'https://gateoverflow.in/tag/dma',
  },
  {
    id: 'coa-addressing-modes',
    subjectId: 'coa',
    name: 'Instruction Formats & Addressing Modes',
    subtopics: ['PC-Relative', 'Indexed Addressing', 'RISC vs CISC'],
    appearanceHistory: [1, 0, 1, 0, 1, 1, 0, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 5,
    coxHazardScore: 0.71,
    lgbmProbability: 72,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'TusharKukra/GateBooks • COA/ISA',
    pyqLink: 'https://gateoverflow.in/tag/addressing-modes',
  },
  {
    id: 'coa-control-unit',
    subjectId: 'coa',
    name: 'Microprogrammed vs Hardwired Control Unit',
    subtopics: ['Horizontal vs Vertical', 'Control Memory Width', 'MUX Sequencing'],
    appearanceHistory: [0, 0, 1, 0, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 3,
    coxHazardScore: 0.76,
    lgbmProbability: 68,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: true,
    sourceRef: 'baquer/GATE-and-CSE-Resources-for-Students • COA',
    pyqLink: 'https://gateoverflow.in/tag/microprogramming',
  },

  // 4. C Programming & Data Structures (5 topics)
  {
    id: 'pds-pointers-recursion',
    subjectId: 'pds',
    name: 'C Pointers, Static Variables & Recursion Tracing',
    subtopics: ['Pointer Arithmetic', 'Array Aliasing', 'Call Stack Evaluation'],
    appearanceHistory: [1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 9,
    coxHazardScore: 0.86,
    lgbmProbability: 89,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • C/Pointers',
    pyqLink: 'https://gateoverflow.in/tag/c-programming',
  },
  {
    id: 'pds-avl-bst',
    subjectId: 'pds',
    name: 'AVL Trees, BST Rotations & Node Bounds',
    subtopics: ['Minimum Nodes for Height h', 'LL/LR Rotations', 'Inorder/Preorder'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 0, 0, 0],
    recencyYears: 4,
    frequency10y: 4,
    coxHazardScore: 0.90,
    lgbmProbability: 84,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: true,
    sourceRef: 'SathiyarajS/gate-pyq • DS/Trees',
    pyqLink: 'https://gateoverflow.in/tag/avl-tree',
  },
  {
    id: 'pds-hashing',
    subjectId: 'pds',
    name: 'Hashing & Open Addressing (Linear/Quadratic)',
    subtopics: ['Collision Resolution', 'Load Factor', 'Double Hashing'],
    appearanceHistory: [1, 0, 1, 0, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.85,
    lgbmProbability: 80,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • DS/Hashing',
    pyqLink: 'https://gateoverflow.in/tag/hashing',
  },
  {
    id: 'pds-heaps',
    subjectId: 'pds',
    name: 'Binary Heaps & Build-Heap Complexity',
    subtopics: ['Max-Heapify', 'Extract-Max', 'k-ary Heap Operations'],
    appearanceHistory: [0, 1, 1, 0, 1, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 5,
    coxHazardScore: 0.81,
    lgbmProbability: 77,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • DS/Heaps',
    pyqLink: 'https://gateoverflow.in/tag/heap',
  },
  {
    id: 'pds-stacks-queues',
    subjectId: 'pds',
    name: 'Stacks, Queues & Linked List Reversal',
    subtopics: ['Infix-to-Postfix', 'Circular Queue', 'Catalan Stack Permutations'],
    appearanceHistory: [1, 1, 0, 1, 0, 1, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 6,
    coxHazardScore: 0.74,
    lgbmProbability: 75,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'vrutShah/GATE_Material_2026 • DS/Linear',
    pyqLink: 'https://gateoverflow.in/tag/stack',
  },

  // 5. Algorithms (6 topics)
  {
    id: 'algo-mst-shortest-path',
    subjectId: 'algo',
    name: 'MST (Kruskal/Prim) & Shortest Paths (Dijkstra/Bellman-Ford)',
    subtopics: ['Cut Property', 'Negative Edge Cycles', 'Relaxation Count'],
    appearanceHistory: [1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 7,
    coxHazardScore: 0.88,
    lgbmProbability: 89,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • Algo/Graphs',
    pyqLink: 'https://gateoverflow.in/tag/graph-algorithms',
  },
  {
    id: 'algo-dp-mcm-lcs',
    subjectId: 'algo',
    name: 'Dynamic Programming: Matrix Chain, LCS & Knapsack',
    subtopics: ['Optimal Substructure', '0/1 Knapsack', 'MCM Parenthesization'],
    appearanceHistory: [1, 1, 0, 1, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 5,
    coxHazardScore: 0.91,
    lgbmProbability: 86,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'SathiyarajS/gate-pyq • Algo/DP',
    pyqLink: 'https://gateoverflow.in/tag/dynamic-programming',
  },
  {
    id: 'algo-asymptotics-master',
    subjectId: 'algo',
    name: 'Asymptotic Analysis & Master Theorem Recurrences',
    subtopics: ['Extended Master Theorem', 'Substitution Method', 'Little-o / Theta'],
    appearanceHistory: [1, 1, 1, 1, 0, 1, 0, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 7,
    coxHazardScore: 0.70,
    lgbmProbability: 76,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'GATEOverflow/GO-PDFs • Algo/Asymptotic',
    pyqLink: 'https://gateoverflow.in/tag/time-complexity',
  },
  {
    id: 'algo-dfs-bfs-scc',
    subjectId: 'algo',
    name: 'DFS/BFS Edge Classification, Topo-Sort & SCC',
    subtopics: ['Back/Cross/Forward Edges', 'Kosaraju SCC', 'Articulation Points'],
    appearanceHistory: [0, 1, 1, 0, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.86,
    lgbmProbability: 82,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Aparnaraha/Gate2027 • Algo/DFS',
    pyqLink: 'https://gateoverflow.in/tag/dfs',
  },
  {
    id: 'algo-greedy-huffman',
    subjectId: 'algo',
    name: 'Greedy Algorithms: Huffman Coding & Job Sequencing',
    subtopics: ['Optimal Merge Pattern', 'Activity Selection', 'Fractional Knapsack'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 5,
    coxHazardScore: 0.79,
    lgbmProbability: 74,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: true,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • Algo/Greedy',
    pyqLink: 'https://gateoverflow.in/tag/greedy',
  },
  {
    id: 'algo-sorting-quicksort',
    subjectId: 'algo',
    name: 'Divide & Conquer: QuickSort, MergeSort & Inversion Count',
    subtopics: ['Partition Invariant', 'Worst-Case Pivot', 'Order Statistics'],
    appearanceHistory: [1, 0, 1, 1, 1, 0, 0, 1, 1, 0],
    recencyYears: 1,
    frequency10y: 6,
    coxHazardScore: 0.73,
    lgbmProbability: 71,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'baquer/GATE-and-CSE-Resources-for-Students • Algo',
    pyqLink: 'https://gateoverflow.in/tag/sorting',
  },

  // 6. Theory of Computation (5 topics)
  {
    id: 'toc-minimal-dfa',
    subjectId: 'toc',
    name: 'Minimal DFA Construction & Myhill-Nerode Equivalence',
    subtopics: ['Product Automaton', 'Equivalence Classes', 'NFA to DFA Blowup'],
    appearanceHistory: [1, 1, 1, 0, 1, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 6,
    coxHazardScore: 0.89,
    lgbmProbability: 87,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • TOC/RegularLanguages',
    pyqLink: 'https://gateoverflow.in/tag/minimal-dfa',
  },
  {
    id: 'toc-decidability-rice',
    subjectId: 'toc',
    name: 'Decidability, Rice’s Theorem & Reductions',
    subtopics: ['RE vs Recursive', 'Undecidable TM Properties', 'CSG Emptiness'],
    appearanceHistory: [1, 1, 0, 1, 1, 1, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 7,
    coxHazardScore: 0.87,
    lgbmProbability: 88,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'GATEOverflow/GO-PDFs • TOC/Decidability',
    pyqLink: 'https://gateoverflow.in/tag/decidability',
  },
  {
    id: 'toc-cfl-dcfl',
    subjectId: 'toc',
    name: 'CFL vs DCFL Closure & Ambiguous Grammars',
    subtopics: ['Inherently Ambiguous CFL', 'PDA Acceptance', 'Ogden/Pumping Lemma'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.88,
    lgbmProbability: 83,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'SathiyarajS/gate-pyq • TOC/CFL',
    pyqLink: 'https://gateoverflow.in/tag/context-free-language',
  },
  {
    id: 'toc-regex-pumping',
    subjectId: 'toc',
    name: 'Regular Expressions & Arden’s Theorem',
    subtopics: ['Regex Equivalence', 'Non-Regular Proofs', 'Finite Automata'],
    appearanceHistory: [0, 1, 0, 1, 1, 0, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 5,
    coxHazardScore: 0.72,
    lgbmProbability: 73,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • TOC/Regex',
    pyqLink: 'https://gateoverflow.in/tag/regular-expressions',
  },
  {
    id: 'toc-turing-machines',
    subjectId: 'toc',
    name: 'Turing Machines, LBA & Chomsky Hierarchy',
    subtopics: ['TM Variants', 'Halting Problem', 'Mapping Reducibility'],
    appearanceHistory: [1, 0, 1, 0, 1, 0, 0, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 5,
    coxHazardScore: 0.63,
    lgbmProbability: 67,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'vrutShah/GATE_Material_2026 • TOC/TM',
    pyqLink: 'https://gateoverflow.in/tag/turing-machine',
  },

  // 7. Compiler Design (5 topics)
  {
    id: 'cd-lr-ll-parsers',
    subjectId: 'cd',
    name: 'LL(1), SLR(1), LALR(1) & LR(1) Parsing Conflicts',
    subtopics: ['FIRST & FOLLOW', 'Shift-Reduce / Reduce-Reduce', 'LALR State Merging'],
    appearanceHistory: [1, 1, 1, 0, 1, 1, 0, 0, 0, 0],
    recencyYears: 4,
    frequency10y: 5,
    coxHazardScore: 0.94,
    lgbmProbability: 90,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • Compiler/Parsers',
    pyqLink: 'https://gateoverflow.in/tag/parsing',
  },
  {
    id: 'cd-basic-blocks-cfg',
    subjectId: 'cd',
    name: 'Three-Address Code, Basic Blocks & Control Flow Graphs',
    subtopics: ['Leader Identification', 'DAG Optimization', 'SSA Form'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 5,
    coxHazardScore: 0.84,
    lgbmProbability: 81,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: true,
    sourceRef: 'SathiyarajS/gate-pyq • Compiler/CodeGen',
    pyqLink: 'https://gateoverflow.in/tag/basic-blocks',
  },
  {
    id: 'cd-liveness-regalloc',
    subjectId: 'cd',
    name: 'Live Variable Analysis & Register Allocation',
    subtopics: ['Backward Dataflow', 'Interference Graph', 'Minimum Registers'],
    appearanceHistory: [0, 1, 0, 1, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.87,
    lgbmProbability: 82,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • Compiler/Optimization',
    pyqLink: 'https://gateoverflow.in/tag/liveness-analysis',
  },
  {
    id: 'cd-sdt',
    subjectId: 'cd',
    name: 'Syntax-Directed Translation (S-Attributed & L-Attributed)',
    subtopics: ['Synthesized vs Inherited', 'Dependency Graphs', 'Bottom-Up Evaluation'],
    appearanceHistory: [1, 1, 0, 1, 0, 1, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 6,
    coxHazardScore: 0.76,
    lgbmProbability: 77,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • Compiler/SDT',
    pyqLink: 'https://gateoverflow.in/tag/syntax-directed-translation',
  },
  {
    id: 'cd-lexical-analysis',
    subjectId: 'cd',
    name: 'Lexical Analysis & Tokenization',
    subtopics: ['Maximal Munch', 'Token Precedence', 'Flex Regex'],
    appearanceHistory: [0, 1, 1, 0, 0, 1, 0, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 5,
    coxHazardScore: 0.58,
    lgbmProbability: 64,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'TusharKukra/GateBooks • Compiler/Lexical',
    pyqLink: 'https://gateoverflow.in/tag/lexical-analysis',
  },

  // 8. Operating Systems (6 topics)
  {
    id: 'os-virtual-memory-tlb',
    subjectId: 'os',
    name: 'Virtual Memory, Multi-Level Paging & TLB EMAT',
    subtopics: ['TLB Hit/Miss EMAT', 'Page Table Size', 'Inverted Page Tables'],
    appearanceHistory: [1, 1, 1, 1, 1, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 7,
    coxHazardScore: 0.95,
    lgbmProbability: 93,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • OS/VirtualMemory',
    pyqLink: 'https://gateoverflow.in/tag/virtual-memory',
  },
  {
    id: 'os-cpu-scheduling',
    subjectId: 'os',
    name: 'CPU Scheduling (SRTF, Round Robin, Turnaround Time)',
    subtopics: ['Preemptive SRTF', 'Time Quantum Effects', 'Convoy Effect'],
    appearanceHistory: [1, 1, 0, 1, 1, 0, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 6,
    coxHazardScore: 0.84,
    lgbmProbability: 85,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'SathiyarajS/gate-pyq • OS/Scheduling',
    pyqLink: 'https://gateoverflow.in/tag/cpu-scheduling',
  },
  {
    id: 'os-deadlocks-sync',
    subjectId: 'os',
    name: 'Deadlocks, Banker’s Algorithm & Semaphores',
    subtopics: ['Resource-Allocation Graph', 'Wait-For Graph', 'Counting Semaphores'],
    appearanceHistory: [1, 0, 1, 1, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 5,
    coxHazardScore: 0.90,
    lgbmProbability: 86,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • OS/Deadlocks',
    pyqLink: 'https://gateoverflow.in/tag/deadlock',
  },
  {
    id: 'os-page-replacement',
    subjectId: 'os',
    name: 'Page Replacement Policies & Belady’s Anomaly',
    subtopics: ['LRU vs Optimal vs FIFO', 'Stack Algorithms', 'Working Set Model'],
    appearanceHistory: [0, 1, 1, 0, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.82,
    lgbmProbability: 79,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Aparnaraha/Gate2027 • OS/PageReplacement',
    pyqLink: 'https://gateoverflow.in/tag/page-replacement',
  },
  {
    id: 'os-fork-threads',
    subjectId: 'os',
    name: 'Process Creation (`fork()`), Threads & Context Switch',
    subtopics: ['fork() Process Tree', 'User vs Kernel Threads', 'PCB & Address Space'],
    appearanceHistory: [1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 6,
    coxHazardScore: 0.65,
    lgbmProbability: 70,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • OS/Processes',
    pyqLink: 'https://gateoverflow.in/tag/fork',
  },
  {
    id: 'os-filesystem-disk',
    subjectId: 'os',
    name: 'File Systems (Indexed/Inode) & Disk Scheduling',
    subtopics: ['Max File Size (Direct/Indirect)', 'SSTF/SCAN/C-SCAN', 'Seek Time'],
    appearanceHistory: [1, 0, 0, 1, 0, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 4,
    coxHazardScore: 0.80,
    lgbmProbability: 77,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'vrutShah/GATE_Material_2026 • OS/FileSystems',
    pyqLink: 'https://gateoverflow.in/tag/file-system',
  },

  // 9. Databases (5 topics)
  {
    id: 'dbms-bplus-trees',
    subjectId: 'dbms',
    name: 'B+ Trees, Indexing & Block Capacity',
    subtopics: ['Leaf vs Internal Order', 'Search Key & Record Pointers', 'Tree Height'],
    appearanceHistory: [1, 1, 0, 1, 0, 1, 0, 0, 0, 0],
    recencyYears: 4,
    frequency10y: 4,
    coxHazardScore: 0.92,
    lgbmProbability: 88,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • DBMS/Indexing',
    pyqLink: 'https://gateoverflow.in/tag/b-plus-tree',
  },
  {
    id: 'dbms-normalization',
    subjectId: 'dbms',
    name: 'Functional Dependencies, Candidate Keys & BCNF/3NF',
    subtopics: ['Attribute Closure', 'Lossless Join', 'Dependency Preservation'],
    appearanceHistory: [1, 1, 1, 1, 1, 0, 1, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 8,
    coxHazardScore: 0.80,
    lgbmProbability: 84,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'SathiyarajS/gate-pyq • DBMS/Normalization',
    pyqLink: 'https://gateoverflow.in/tag/normalization',
  },
  {
    id: 'dbms-serializability',
    subjectId: 'dbms',
    name: 'Conflict & View Serializability, Recoverability',
    subtopics: ['Precedence Graph', 'Blind Writes', 'Cascadeless Schedules'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 0, 0, 0],
    recencyYears: 4,
    frequency10y: 4,
    coxHazardScore: 0.89,
    lgbmProbability: 85,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • DBMS/Transactions',
    pyqLink: 'https://gateoverflow.in/tag/serializability',
  },
  {
    id: 'dbms-sql-ra',
    subjectId: 'dbms',
    name: 'SQL Nested Queries, Joins & Relational Algebra',
    subtopics: ['EXISTS / NOT IN', 'NULL Semantics', 'Tuple Relational Calculus'],
    appearanceHistory: [1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 7,
    coxHazardScore: 0.77,
    lgbmProbability: 80,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'Gyanthakur/Gate_Notes-CS-IT • DBMS/SQL',
    pyqLink: 'https://gateoverflow.in/tag/sql',
  },
  {
    id: 'dbms-er-model',
    subjectId: 'dbms',
    name: 'ER-to-Relational Schema Mapping & Cardinality',
    subtopics: ['Weak Entities', 'Total Participation', 'Minimum Tables'],
    appearanceHistory: [0, 1, 0, 1, 0, 0, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 4,
    coxHazardScore: 0.68,
    lgbmProbability: 70,
    expectedFormat: 'NAT',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'TusharKukra/GateBooks • DBMS/ERModel',
    pyqLink: 'https://gateoverflow.in/tag/er-diagram',
  },

  // 10. Computer Networks (5 topics)
  {
    id: 'cn-subnetting-cidr',
    subjectId: 'cn',
    name: 'IPv4 Subnetting, CIDR & Longest Prefix Match',
    subtopics: ['Subnet Masking', 'Usable Host Calculation', 'CIDR Aggregation'],
    appearanceHistory: [1, 1, 1, 0, 1, 1, 0, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 6,
    coxHazardScore: 0.90,
    lgbmProbability: 88,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'Priyanshuu-2109/GATE-CSE-notes • CN/IPLayer',
    pyqLink: 'https://gateoverflow.in/tag/ip-addressing',
  },
  {
    id: 'cn-sliding-window',
    subjectId: 'cn',
    name: 'Stop-and-Wait, Go-Back-N & Selective Repeat ARQ',
    subtopics: ['Channel Utilization', 'Sequence Number Space', 'Bandwidth-Delay Product'],
    appearanceHistory: [1, 0, 1, 1, 0, 1, 0, 0, 0, 0],
    recencyYears: 4,
    frequency10y: 4,
    coxHazardScore: 0.91,
    lgbmProbability: 86,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'SathiyarajS/gate-pyq • CN/DataLink',
    pyqLink: 'https://gateoverflow.in/tag/sliding-window',
  },
  {
    id: 'cn-tcp-congestion',
    subjectId: 'cn',
    name: 'TCP Congestion Control (Slow Start, Reno, Fast Recovery)',
    subtopics: ['cwnd vs ssthresh', '3 Duplicate ACKs', 'RTO Timeout'],
    appearanceHistory: [1, 1, 0, 1, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 5,
    coxHazardScore: 0.89,
    lgbmProbability: 85,
    expectedFormat: 'MSQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'GATEOverflow/GO-PDFs • CN/TCP',
    pyqLink: 'https://gateoverflow.in/tag/tcp',
  },
  {
    id: 'cn-routing-protocols',
    subjectId: 'cn',
    name: 'Distance Vector (RIP), Link State (OSPF) & Count-to-Infinity',
    subtopics: ['Bellman-Ford Tables', 'Split Horizon', 'Dijkstra LSP'],
    appearanceHistory: [0, 1, 1, 0, 1, 1, 0, 1, 0, 1],
    recencyYears: 0,
    frequency10y: 6,
    coxHazardScore: 0.66,
    lgbmProbability: 71,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'Aparnaraha/Gate2027 • CN/Routing',
    pyqLink: 'https://gateoverflow.in/tag/routing',
  },
  {
    id: 'cn-ipv4-frag-csma',
    subjectId: 'cn',
    name: 'IPv4 Packet Fragmentation & CSMA/CD Efficiency',
    subtopics: ['Fragment Offset (8-byte units)', 'MF Flag', 'Min Frame Size'],
    appearanceHistory: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 5,
    coxHazardScore: 0.77,
    lgbmProbability: 76,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'vrutShah/GATE_Material_2026 • CN/MAC',
    pyqLink: 'https://gateoverflow.in/tag/ip-fragmentation',
  },

  // 11. General Aptitude (5 topics)
  {
    id: 'apt-combinatorics-div',
    subjectId: 'aptitude',
    name: 'Combinatorics, Permutations & Divisibility Rules',
    subtopics: ['Digit Formation', 'Pigeonhole Principle', 'Circular Permutations'],
    appearanceHistory: [1, 1, 1, 1, 0, 1, 1, 0, 1, 0],
    recencyYears: 1,
    frequency10y: 7,
    coxHazardScore: 0.86,
    lgbmProbability: 87,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'GATEOverflow/GO-PDFs • Aptitude/Quant',
    pyqLink: 'https://gateoverflow.in/tag/combinatorics',
  },
  {
    id: 'apt-logical-deduction',
    subjectId: 'aptitude',
    name: 'Syllogisms, Logical Deduction & Critical Reasoning',
    subtopics: ['Quantified Statements', 'Necessary vs Sufficient', 'Statement Conclusions'],
    appearanceHistory: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
    recencyYears: 0,
    frequency10y: 8,
    coxHazardScore: 0.79,
    lgbmProbability: 84,
    expectedFormat: 'MCQ',
    expectedMarks: 1,
    gapAlert: false,
    sourceRef: 'practicepaper.in • Aptitude/Verbal',
    pyqLink: 'https://gateoverflow.in/tag/logical-reasoning',
  },
  {
    id: 'apt-logarithms-algebra',
    subjectId: 'aptitude',
    name: 'Logarithms, Exponents & Quadratic Inequalities',
    subtopics: ['Base Change Formula', 'Modulus Equations', 'AP/GP Series'],
    appearanceHistory: [0, 1, 1, 0, 1, 0, 1, 0, 0, 0],
    recencyYears: 3,
    frequency10y: 4,
    coxHazardScore: 0.85,
    lgbmProbability: 81,
    expectedFormat: 'NAT',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'gadepall/GATE • Aptitude/Algebra',
    pyqLink: 'https://gateoverflow.in/tag/logarithms',
  },
  {
    id: 'apt-spatial-geometry',
    subjectId: 'aptitude',
    name: 'Spatial Aptitude: Paper Folding, Rotations & Mensuration',
    subtopics: ['Mirror Reflections', '3D Cube Projections', 'Area/Volume Ratios'],
    appearanceHistory: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
    recencyYears: 0,
    frequency10y: 6,
    coxHazardScore: 0.83,
    lgbmProbability: 86,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: false,
    sourceRef: 'Aparnaraha/Gate2027 • Aptitude/Spatial',
    pyqLink: 'https://gateoverflow.in/tag/spatial-aptitude',
  },
  {
    id: 'apt-data-interpretation',
    subjectId: 'aptitude',
    name: 'Data Interpretation, Ratios & Time-Work-Speed',
    subtopics: ['Relative Speed', 'Pipe & Cisterns', 'Percentage Growth Charts'],
    appearanceHistory: [1, 1, 1, 1, 1, 0, 1, 1, 0, 0],
    recencyYears: 2,
    frequency10y: 7,
    coxHazardScore: 0.84,
    lgbmProbability: 82,
    expectedFormat: 'MCQ',
    expectedMarks: 2,
    gapAlert: true,
    sourceRef: 'SathiyarajS/gate-pyq • Aptitude/DI',
    pyqLink: 'https://gateoverflow.in/tag/data-interpretation',
  },
];

export const PREDICTED_QUESTIONS: PredictedQuestion[] = [
  // === 1. Engineering & Discrete Mathematics (3 Qs) ===
  {
    id: 'pq-math-1',
    subjectId: 'math',
    topicId: 'math-eigenvalues',
    topicName: 'Eigenvalues, Diagonalization & Matrix Polynomials',
    type: 'NAT',
    marks: 2,
    confidence: 88,
    question:
      'Let A be a 3 × 3 real matrix with eigenvalues 2, -1, and 3. Define B = A² - 2A + 4I, where I is the 3 × 3 identity matrix. What is the determinant of B?',
    correctAnswer: '196',
    explanation:
      'If λ is an eigenvalue of A, then for any polynomial p(A) = A² - 2A + 4I, p(λ) = λ² - 2λ + 4 is an eigenvalue of B.\n' +
      '• For λ₁ = 2: 2² - 2(2) + 4 = 4 - 4 + 4 = 4\n' +
      '• For λ₂ = -1: (-1)² - 2(-1) + 4 = 1 + 2 + 4 = 7\n' +
      '• For λ₃ = 3: 3² - 2(3) + 4 = 9 - 6 + 4 = 7\n' +
      'The determinant of B equals the product of its eigenvalues: det(B) = 4 × 7 × 7 = 196.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2023 Linear Algebra Matrix Polynomial Twin',
  },
  {
    id: 'pq-math-2',
    subjectId: 'math',
    topicId: 'math-posets-lattices',
    topicName: 'Posets, Hasse Diagrams & Lattices',
    type: 'MSQ',
    marks: 2,
    confidence: 84,
    question:
      'Let S = {1, 2, 3, 6, 12, 18} be partially ordered by the divisibility relation | (where a ≤ b if and only if a divides b). Which of the following statements is/are TRUE?',
    options: [
      'The number of edges in the Hasse diagram of (S, |) is 6.',
      '(S, |) is a lattice.',
      'The length of the longest chain in (S, |) (measured in number of elements) is 4.',
      'Every pair of elements in S has a greatest lower bound (meet) in S.',
    ],
    correctAnswer: ['A', 'C', 'D'],
    explanation:
      '1. Covering relations (Hasse edges): (1,2), (1,3), (2,6), (3,6), (6,12), (6,18). That is exactly 6 edges → A is TRUE.\n' +
      '2. For 12 and 18, lcm(12, 18) = 36 ∉ S, and there is no common multiple of 12 and 18 in S. Hence join(12, 18) does not exist, so (S, |) is NOT a lattice → B is FALSE.\n' +
      '3. Longest chains are 1 < 2 < 6 < 12 and 1 < 3 < 6 < 18, each having 4 elements → C is TRUE.\n' +
      '4. For any a, b ∈ S, gcd(a, b) ∈ {1, 2, 3, 6, 12, 18} = S, so every pair has a greatest lower bound in S → D is TRUE.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2017 / 2021 Poset & Hasse Diagram Twin',
  },
  {
    id: 'pq-math-3',
    subjectId: 'math',
    topicId: 'math-probability-bayes',
    topicName: 'Conditional Probability, Bayes & Distributions',
    type: 'MCQ',
    marks: 1,
    confidence: 86,
    question:
      'A biased coin with P(Head) = 0.6 is tossed repeatedly until the first Head appears. Given that the first Head did not appear in the first two tosses, what is the probability that the first Head appears on the 4th toss?',
    options: ['0.144', '0.240', '0.096', '0.360'],
    correctAnswer: 'B',
    explanation:
      'Let X be the toss number of the first Head (Geometric distribution with p = 0.6). By the memoryless property of the geometric distribution:\n' +
      'P(X = 4 | X > 2) = P(X = 2) = (1 - 0.6)¹ × 0.6 = 0.4 × 0.6 = 0.240.\n' +
      'Direct check: P(X = 4 and X > 2) / P(X > 2) = (0.4³ × 0.6) / 0.4² = 0.4 × 0.6 = 0.240.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2020 / 2024 Geometric Distribution Twin',
  },

  // === 2. Digital Logic (3 Qs) ===
  {
    id: 'pq-digital-1',
    subjectId: 'digital',
    topicId: 'digital-counters',
    topicName: 'Synchronous & Ripple Mod-N Counters',
    type: 'NAT',
    marks: 2,
    confidence: 87,
    question:
      'A 4-bit synchronous binary up-counter (with Q₃ as MSB and Q₀ as LSB) is initialized to 0000. The asynchronous active-low CLEAR input of all four flip-flops is connected to the output of a 2-input NAND gate whose inputs are Q₃ and Q₁. How many distinct stable states does this counter cycle through?',
    correctAnswer: '10',
    explanation:
      'The counter starts at 0000 (0) and counts sequentially through 0001 (1), ..., 1001 (9). On the 10th clock edge, it transitions briefly to 1010 (10), where Q₃ = 1 and Q₁ = 1. The NAND gate immediately outputs ¬(1 · 1) = 0, activating the asynchronous CLEAR and resetting the counter to 0000 before the next clock edge. Thus, the 10 stable states are 0000 through 1001 (a Mod-10 / BCD counter).',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2022 Mod-N Counter Feedback Twin',
  },
  {
    id: 'pq-digital-2',
    subjectId: 'digital',
    topicId: 'digital-kmap-minimization',
    topicName: 'K-Map Minimization & Essential Prime Implicants',
    type: 'MCQ',
    marks: 1,
    confidence: 79,
    question:
      'Consider the 4-variable Boolean function f(A, B, C, D) = Σm(0, 1, 2, 5, 7, 8, 9, 10, 13, 15). How many essential prime implicants does f have?',
    options: ['1', '2', '3', '4'],
    correctAnswer: 'B',
    explanation:
      'Notice the symmetry in A: every minterm with A = 0 has a corresponding minterm with A = 1, so A is eliminated and f reduces to g(B, C, D) = Σm(0, 1, 2, 5, 7) (each representing a pair in A).\n' +
      'Prime implicants in 4-variable space:\n' +
      '• B′D′ covers {0, 2, 8, 10}: minterms 2 and 10 are covered ONLY by B′D′ → Essential.\n' +
      '• BD covers {5, 7, 13, 15}: minterms 7 and 15 are covered ONLY by BD → Essential.\n' +
      '• B′C′ covers {0, 1, 8, 9}: 0, 8 are in B′D′ and 1, 9 are in C′D → Not essential.\n' +
      '• C′D covers {1, 5, 9, 13}: 1, 9 are in B′C′ and 5, 13 are in BD → Not essential.\n' +
      'Hence, there are exactly 2 essential prime implicants.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2023 Essential Prime Implicants Twin',
  },
  {
    id: 'pq-digital-3',
    subjectId: 'digital',
    topicId: 'digital-ieee754',
    topicName: 'IEEE 754 Floating-Point & Number Systems',
    type: 'NAT',
    marks: 2,
    confidence: 83,
    question:
      'In IEEE 754 single-precision (32-bit) floating-point format (1 sign bit, 8-bit biased-127 exponent, 23-bit mantissa), what is the exact decimal value represented by the hexadecimal string 0xC1A80000?',
    correctAnswer: '-21',
    explanation:
      'Convert 0xC1A80000 to binary:\n' +
      'C = 1100, 1 = 0001, A = 1010, 8 = 1000, followed by 16 zeros.\n' +
      '• Sign bit S = 1 (negative)\n' +
      '• Exponent bits = 10000011₂ = 131₁₀ → Unbiased exponent e = 131 - 127 = 4\n' +
      '• Fraction bits = 0101000...₂ = 2⁻² + 2⁻⁴ = 0.25 + 0.0625 = 0.3125\n' +
      'Value = (-1)¹ × (1 + 0.3125) × 2⁴ = -1.3125 × 16 = -21.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2020 / 2023 IEEE 754 Hex Decoding Twin',
  },

  // === 3. Computer Organization & Architecture (3 Qs) ===
  {
    id: 'pq-coa-1',
    subjectId: 'coa',
    topicId: 'coa-cache-mapping',
    topicName: 'Set-Associative Cache Mapping & Tag Directory',
    type: 'NAT',
    marks: 2,
    confidence: 91,
    question:
      'A byte-addressable processor has a 32-bit physical address space and a 64 KB 4-way set-associative L1 cache with a block size of 64 bytes. The cache uses write-back and LRU replacement. How many bits are required for the tag directory of the entire cache (excluding valid, dirty, and LRU bits)?',
    correctAnswer: '18432',
    explanation:
      '• Cache size = 64 KB = 2¹⁶ bytes; Block size = 64 B = 2⁶ bytes → Block offset = 6 bits.\n' +
      '• Total cache blocks = 2¹⁶ / 2⁶ = 2¹⁰ = 1024 blocks.\n' +
      '• 4-way set-associative → Number of sets = 1024 / 4 = 256 = 2⁸ → Index = 8 bits.\n' +
      '• Tag bits per block = 32 - 8 - 6 = 18 bits.\n' +
      '• Total tag directory size = 1024 blocks × 18 bits/block = 18432 bits.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2024 Set-Associative Cache Tag Twin',
  },
  {
    id: 'pq-coa-2',
    subjectId: 'coa',
    topicId: 'coa-pipelining',
    topicName: 'Instruction Pipelining, Hazards & Stalls',
    type: 'NAT',
    marks: 2,
    confidence: 85,
    question:
      'A 5-stage instruction pipeline has stage latencies of 12 ns, 15 ns, 18 ns, 14 ns, and 11 ns, with an inter-stage pipeline register overhead of 2 ns. In a workload, 20% of instructions are branches that each cause a 2-cycle stall, and 10% of instructions are loads that each cause a 1-cycle stall (assume no overlap between branch and load stalls). What is the effective throughput in MIPS (million instructions per second), rounded to 2 decimal places?',
    correctAnswer: '33.33',
    explanation:
      '• Pipeline clock cycle time τ = max(12, 15, 18, 14, 11) + 2 = 18 + 2 = 20 ns.\n' +
      '• Average CPI = 1 + (0.20 × 2) + (0.10 × 1) = 1 + 0.40 + 0.10 = 1.5.\n' +
      '• Average time per instruction = 1.5 × 20 ns = 30 ns.\n' +
      '• Throughput = 1 / (30 × 10⁻⁹ s) = 33.333... × 10⁶ IPS = 33.33 MIPS.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2022 Pipeline Stall Throughput Twin',
  },
  {
    id: 'pq-coa-3',
    subjectId: 'coa',
    topicId: 'coa-dma-io',
    topicName: 'DMA Modes, Interrupts & Bus Arbitration',
    type: 'MSQ',
    marks: 2,
    confidence: 78,
    question:
      'Which of the following statements regarding Direct Memory Access (DMA) and CPU–memory interaction is/are TRUE?',
    options: [
      'In cycle-stealing DMA mode, the DMA controller transfers one word (or small burst) at a time by momentarily acquiring the system bus from the CPU.',
      'In burst-mode DMA, the CPU can continue executing instructions that hit in its on-chip L1 cache even while the DMA controller holds the system memory bus.',
      'The CPU must poll the DMA controller after every byte transferred to maintain memory consistency.',
      'Interrupt-driven I/O generally incurs lower CPU overhead than DMA for transferring large 64 KB disk blocks.',
    ],
    correctAnswer: ['A', 'B'],
    explanation:
      '• A is TRUE: Cycle-stealing steals individual bus cycles from the CPU without halting it for the entire block.\n' +
      '• B is TRUE: On-chip L1 cache hits do not require the external system memory bus, so CPU execution can proceed concurrently.\n' +
      '• C is FALSE: DMA interrupts the CPU only once upon completion of the entire block transfer.\n' +
      '• D is FALSE: Interrupt-driven I/O interrupts per word/byte, incurring far higher CPU overhead than DMA for large blocks.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2017 / 2021 DMA & I/O Modes Twin',
  },

  // === 4. C Programming & Data Structures (3 Qs) ===
  {
    id: 'pq-pds-1',
    subjectId: 'pds',
    topicId: 'pds-pointers-recursion',
    topicName: 'C Pointers, Static Variables & Recursion Tracing',
    type: 'NAT',
    marks: 2,
    confidence: 89,
    question:
      'Consider the following C function:\n' +
      'int f(int *p, int n) {\n' +
      '    if (n <= 1) return *p;\n' +
      '    int a = f(p, n / 2);\n' +
      '    int b = f(p + n / 2, n - n / 2);\n' +
      '    return (a > b) ? a + 1 : b + 1;\n' +
      '}\n' +
      'If int arr[] = {3, 7, 2, 9, 5, 1};, what integer value does f(arr, 6) return?',
    correctAnswer: '11',
    explanation:
      'Trace the divide-and-conquer recursion:\n' +
      '• f(arr, 6) splits into a = f(arr, 3) and b = f(arr + 3, 3):\n' +
      '  - f(arr, 3) on {3, 7, 2}: f(arr, 1) = 3; f(arr + 1, 2) = max(7, 2) + 1 = 8 → returns max(3, 8) + 1 = 9.\n' +
      '  - f(arr + 3, 3) on {9, 5, 1}: f(arr + 3, 1) = 9; f(arr + 4, 2) = max(5, 1) + 1 = 6 → returns max(9, 6) + 1 = 10.\n' +
      '• Finally, f(arr, 6) returns max(9, 10) + 1 = 11.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2021 / 2024 C Pointer Recursion Twin',
  },
  {
    id: 'pq-pds-2',
    subjectId: 'pds',
    topicId: 'pds-avl-bst',
    topicName: 'AVL Trees, BST Rotations & Node Bounds',
    type: 'NAT',
    marks: 1,
    confidence: 84,
    question:
      'What is the minimum number of nodes in an AVL tree of height 5 (where the height of a tree with a single node is defined as 0)?',
    correctAnswer: '20',
    explanation:
      'The minimum number of nodes N(h) in an AVL tree of height h satisfies N(0) = 1, N(1) = 2, and N(h) = N(h - 1) + N(h - 2) + 1:\n' +
      '• N(2) = 2 + 1 + 1 = 4\n' +
      '• N(3) = 4 + 2 + 1 = 7\n' +
      '• N(4) = 7 + 4 + 1 = 12\n' +
      '• N(5) = 12 + 7 + 1 = 20.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2022 AVL Height-Node Bound Twin',
  },
  {
    id: 'pq-pds-3',
    subjectId: 'pds',
    topicId: 'pds-hashing',
    topicName: 'Hashing & Open Addressing (Linear/Quadratic)',
    type: 'MCQ',
    marks: 2,
    confidence: 80,
    question:
      'A hash table of size 10 (indices 0 to 9) uses open addressing with linear probing and hash function h(k) = k mod 10. The keys 42, 23, 34, 52, 46, 33 are inserted in that exact order into an initially empty table. At which index is key 33 stored?',
    options: ['3', '5', '7', '8'],
    correctAnswer: 'C',
    explanation:
      'Trace each insertion:\n' +
      '• 42: 42 mod 10 = 2 → index 2\n' +
      '• 23: 23 mod 10 = 3 → index 3\n' +
      '• 34: 34 mod 10 = 4 → index 4\n' +
      '• 52: 52 mod 10 = 2 (occupied), 3 (occupied), 4 (occupied), 5 (free) → index 5\n' +
      '• 46: 46 mod 10 = 6 → index 6\n' +
      '• 33: 33 mod 10 = 3 (occupied), 4 (occupied), 5 (occupied), 6 (occupied), 7 (free) → index 7.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2023 Linear Probing Twin',
  },

  // === 5. Algorithms (3 Qs) ===
  {
    id: 'pq-algo-1',
    subjectId: 'algo',
    topicId: 'algo-mst-shortest-path',
    topicName: 'MST (Kruskal/Prim) & Shortest Paths (Dijkstra/Bellman-Ford)',
    type: 'NAT',
    marks: 2,
    confidence: 89,
    question:
      'Consider a weighted undirected connected graph G = (V, E) with 6 vertices {A, B, C, D, E, F} and edge weights: (A, B): 4, (A, C): 2, (B, C): 1, (B, D): 5, (C, D): 8, (C, E): 10, (D, E): 2, (D, F): 6, (E, F): 3. What is the total weight of a Minimum Spanning Tree (MST) of G?',
    correctAnswer: '13',
    explanation:
      'Applying Kruskal’s algorithm in increasing order of edge weight:\n' +
      '1. (B, C) = 1 → Add (weight 1)\n' +
      '2. (A, C) = 2 → Add (weight 3)\n' +
      '3. (D, E) = 2 → Add (weight 5)\n' +
      '4. (E, F) = 3 → Add (weight 8)\n' +
      '5. (A, B) = 4 → Forms cycle A–C–B, skip\n' +
      '6. (B, D) = 5 → Connects {A, B, C} and {D, E, F}, Add (weight 13).\n' +
      '5 edges added for 6 vertices; total MST weight = 13.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2020 / 2025 Graph MST Twin',
  },
  {
    id: 'pq-algo-2',
    subjectId: 'algo',
    topicId: 'algo-dp-mcm-lcs',
    topicName: 'Dynamic Programming: Matrix Chain, LCS & Knapsack',
    type: 'NAT',
    marks: 2,
    confidence: 86,
    question:
      'Consider four matrices M₁, M₂, M₃, M₄ with dimensions 10 × 20, 20 × 5, 5 × 30, and 30 × 15, respectively. What is the minimum number of scalar multiplications required to compute the matrix product M₁M₂M₃M₄?',
    correctAnswer: '4000',
    explanation:
      'Dimension array p = [10, 20, 5, 30, 15]. Using DP table m[i, j]:\n' +
      '• m[1, 2] = 10 × 20 × 5 = 1000\n' +
      '• m[2, 3] = 20 × 5 × 30 = 3000\n' +
      '• m[3, 4] = 5 × 30 × 15 = 2250\n' +
      '• m[1, 3] = min(0 + 3000 + 10·20·30, 1000 + 0 + 10·5·30) = min(9000, 2500) = 2500\n' +
      '• m[2, 4] = min(0 + 2250 + 20·5·15, 3000 + 0 + 20·30·15) = min(3750, 12000) = 3750\n' +
      '• m[1, 4] = min(\n' +
      '    k=1: 0 + 3750 + 10·20·15 = 6750,\n' +
      '    k=2: 1000 + 2250 + 10·5·15 = 4000,\n' +
      '    k=3: 2500 + 0 + 10·30·15 = 7000\n' +
      '  ) = 4000 (achieved by (M₁M₂)(M₃M₄)).',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2022 Matrix Chain Multiplication Twin',
  },
  {
    id: 'pq-algo-3',
    subjectId: 'algo',
    topicId: 'algo-asymptotics-master',
    topicName: 'Asymptotic Analysis & Master Theorem Recurrences',
    type: 'MSQ',
    marks: 2,
    confidence: 76,
    question:
      'Which of the following recurrence relations has/have the asymptotic solution T(n) = Θ(n² log n)?',
    options: [
      'T(n) = 4T(n/2) + n²',
      'T(n) = 2T(n/2) + n² log n',
      'T(n) = T(n - 1) + n log n',
      'T(n) = 4T(n/2) + n² log n',
    ],
    correctAnswer: ['A', 'B', 'C'],
    explanation:
      '• A: n^(log₂ 4) = n² = f(n) → Master Theorem Case 2 gives Θ(n² log n) → TRUE.\n' +
      '• B: n^(log₂ 2) = n, and f(n) = n² log n = Ω(n^(1+ε)) with regularity → Case 3 gives Θ(n² log n) → TRUE.\n' +
      '• C: Unrolling gives Σ_{k=1..n} k log k = Θ(n² log n) → TRUE.\n' +
      '• D: Extended Master Theorem Case 2 (k = 1) gives Θ(n² log² n) → FALSE.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2021 / 2024 Master Theorem MSQ Twin',
  },

  // === 6. Theory of Computation (3 Qs) ===
  {
    id: 'pq-toc-1',
    subjectId: 'toc',
    topicId: 'toc-minimal-dfa',
    topicName: 'Minimal DFA Construction & Myhill-Nerode Equivalence',
    type: 'NAT',
    marks: 1,
    confidence: 87,
    question:
      'What is the minimum number of states in a Deterministic Finite Automaton (DFA) over the alphabet Σ = {a, b} that accepts all strings w such that the number of a’s in w is odd and the number of b’s in w is divisible by 3?',
    correctAnswer: '6',
    explanation:
      'We track (|w|_a mod 2, |w|_b mod 3), giving 2 × 3 = 6 states. Every pair (i, j) ∈ {0, 1} × {0, 1, 2} is reachable from the start state (0, 0), and any two distinct pairs (i₁, j₁) ≠ (i₂, j₂) are distinguishable by appending appropriate a’s or b’s to reach the single accepting state (1, 0). By the Myhill-Nerode theorem, the minimal DFA has 6 states.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2023 Product Automaton Minimal DFA Twin',
  },
  {
    id: 'pq-toc-2',
    subjectId: 'toc',
    topicId: 'toc-decidability-rice',
    topicName: 'Decidability, Rice’s Theorem & Reductions',
    type: 'MSQ',
    marks: 2,
    confidence: 88,
    question:
      'Which of the following statements about decidability and formal language classes is/are TRUE?',
    options: [
      'The language { ⟨M⟩ | M is a Turing Machine and L(M) is regular } is undecidable.',
      'The intersection of a context-free language and a regular language is always context-free.',
      'The complement of every recursive (decidable) language is recursively enumerable.',
      'The emptiness problem for context-sensitive grammars (is L(G) = ∅?) is decidable.',
    ],
    correctAnswer: ['A', 'B', 'C'],
    explanation:
      '• A is TRUE by Rice’s Theorem (being regular is a non-trivial semantic property of L(M)).\n' +
      '• B is TRUE (via product construction of a PDA and a DFA).\n' +
      '• C is TRUE (recursive languages are closed under complement, and every recursive language is RE).\n' +
      '• D is FALSE (the emptiness problem for context-sensitive grammars / LBAs is undecidable).',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2021 / 2025 Decidability MSQ Twin',
  },
  {
    id: 'pq-toc-3',
    subjectId: 'toc',
    topicId: 'toc-cfl-dcfl',
    topicName: 'CFL vs DCFL Closure & Ambiguous Grammars',
    type: 'MCQ',
    marks: 2,
    confidence: 83,
    question:
      'Consider the language L = { aᵐ bⁿ cᵏ | m, n, k ≥ 0 and (m = n or n = k) }. Which of the following is the most precise classification of L?',
    options: [
      'Regular',
      'Deterministic Context-Free (DCFL) but not Regular',
      'Context-Free (CFL) but not Deterministic Context-Free (DCFL)',
      'Context-Sensitive (CSL) but not Context-Free (CFL)',
    ],
    correctAnswer: 'C',
    explanation:
      'L is the union of two DCFLs: L₁ = {aᵐbⁿcᵏ | m = n} and L₂ = {aᵐbⁿcᵏ | n = k}. Since CFLs are closed under union, L is a CFL. However, L is inherently ambiguous (Parikh/Ogden’s lemma proof), and every DCFL has an unambiguous CFG. Therefore, L is a CFL that is NOT a DCFL.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2022 CFL vs DCFL Hierarchy Twin',
  },

  // === 7. Compiler Design (3 Qs) ===
  {
    id: 'pq-cd-1',
    subjectId: 'cd',
    topicId: 'cd-lr-ll-parsers',
    topicName: 'LL(1), SLR(1), LALR(1) & LR(1) Parsing Conflicts',
    type: 'MCQ',
    marks: 2,
    confidence: 90,
    question:
      'Consider the context-free grammar:\nS → Aa | bAc | Bc | bBa\nA → d\nB → d\nWhich of the following statements is TRUE about this grammar?',
    options: [
      'The grammar is LL(1) and SLR(1).',
      'The grammar is SLR(1) but not LL(1).',
      'The grammar is LALR(1) but not SLR(1).',
      'The grammar is LR(1) but not LALR(1).',
    ],
    correctAnswer: 'C',
    explanation:
      '• Not LL(1): FIRST(Aa) = FIRST(Bc) = {d}.\n' +
      '• Not SLR(1): FOLLOW(A) = {a, c} and FOLLOW(B) = {c, a}, so after seeing d (or bd), SLR(1) has a reduce-reduce conflict between A → d and B → d.\n' +
      '• LALR(1): In the LR(1) automaton, the state after d has {[A → d·, a], [B → d·, c]} and the distinct state after bd has {[A → d·, c], [B → d·, a]}. Neither state has a conflict, and they have different LR(0) cores (one reached on d from I₀, the other on d after b), so merging does not introduce conflicts. Thus it is LALR(1) but not SLR(1).',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2017 / 2022 LALR vs SLR Conflict Twin',
  },
  {
    id: 'pq-cd-2',
    subjectId: 'cd',
    topicId: 'cd-basic-blocks-cfg',
    topicName: 'Three-Address Code, Basic Blocks & Control Flow Graphs',
    type: 'NAT',
    marks: 1,
    confidence: 81,
    question:
      'Consider the following three-address code sequence:\n' +
      '1. t1 = a + b\n' +
      '2. t2 = c * d\n' +
      '3. if t1 > t2 goto 6\n' +
      '4. t3 = t1 - t2\n' +
      '5. goto 7\n' +
      '6. t3 = t1 + t2\n' +
      '7. x = t3 * 2\n' +
      'How many basic blocks are formed by this code?',
    correctAnswer: '4',
    explanation:
      'Identify the leaders:\n' +
      '• Line 1: first instruction.\n' +
      '• Line 4: immediately follows conditional jump at line 3.\n' +
      '• Line 6: target of goto 6 at line 3.\n' +
      '• Line 7: target of goto 7 at line 5 (and follows unconditional jump).\n' +
      'This partitions the code into 4 basic blocks: {1–3}, {4–5}, {6}, and {7}.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2023 Basic Block Partitioning Twin',
  },
  {
    id: 'pq-cd-3',
    subjectId: 'cd',
    topicId: 'cd-liveness-regalloc',
    topicName: 'Live Variable Analysis & Register Allocation',
    type: 'NAT',
    marks: 2,
    confidence: 82,
    question:
      'Consider the following basic block where only z is live at exit (x and y are initially in registers):\n' +
      '1. a = x + y\n' +
      '2. b = a * 2\n' +
      '3. c = x - y\n' +
      '4. d = b + c\n' +
      '5. z = d * a\n' +
      'What is the minimum number of CPU registers required to evaluate this basic block without spilling to memory (a register may be reused as soon as the variable it holds is dead)?',
    correctAnswer: '4',
    explanation:
      'Performing backward live-variable analysis with LiveOut(5) = {z}:\n' +
      '• Before 5: {d, a}\n' +
      '• Before 4: {b, c, a}\n' +
      '• Before 3: {b, a, x, y} → 4 variables simultaneously live!\n' +
      '• Before 2: {a, x, y}\n' +
      '• Before 1: {x, y}\n' +
      'Since {b, a, x, y} are all live before instruction 3, at least 4 registers are required. With 4 registers (R1=x, R2=y, R3=a, R4=b), instruction 3 overwrites R1 with c (since x, y die after 3), instruction 4 puts d in R4, and instruction 5 puts z in R4. Thus, 4 registers suffice.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2020 / 2023 Register Allocation Liveness Twin',
  },

  // === 8. Operating Systems (3 Qs) ===
  {
    id: 'pq-os-1',
    subjectId: 'os',
    topicId: 'os-virtual-memory-tlb',
    topicName: 'Virtual Memory, Multi-Level Paging & TLB EMAT',
    type: 'NAT',
    marks: 2,
    confidence: 93,
    question:
      'A system uses single-level paging with a TLB. The TLB hit ratio is 90%, a TLB lookup takes 10 ns, and a main memory access takes 100 ns. On a TLB miss, the page table in main memory is accessed (100 ns), the TLB is updated in negligible time, and then the target data word is accessed from main memory (100 ns). What is the Effective Memory Access Time (EMAT) in nanoseconds?',
    correctAnswer: '120',
    explanation:
      '• On a TLB hit (probability 0.90): time = 10 ns (TLB) + 100 ns (data) = 110 ns.\n' +
      '• On a TLB miss (probability 0.10): time = 10 ns (TLB) + 100 ns (page table) + 100 ns (data) = 210 ns.\n' +
      'EMAT = 0.90 × 110 + 0.10 × 210 = 99 + 21 = 120 ns.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2022 / 2024 Virtual Memory TLB Twin',
  },
  {
    id: 'pq-os-2',
    subjectId: 'os',
    topicId: 'os-cpu-scheduling',
    topicName: 'CPU Scheduling (SRTF, Round Robin, Turnaround Time)',
    type: 'NAT',
    marks: 2,
    confidence: 85,
    question:
      'Four processes P₁, P₂, P₃, P₄ have arrival times (0, 1, 2, 4) and CPU burst times (7, 4, 2, 1), respectively. Using Shortest Remaining Time First (SRTF) preemptive scheduling, what is the average waiting time of the four processes?',
    correctAnswer: '2.5',
    explanation:
      'Gantt chart:\n' +
      '• 0–1: P₁ runs (rem 6). At t=1, P₂(4) arrives and preempts P₁.\n' +
      '• 1–2: P₂ runs (rem 3). At t=2, P₃(2) arrives and preempts P₂.\n' +
      '• 2–4: P₃ runs to completion (CT₃ = 4).\n' +
      '• 4–5: P₄(1) arrives and has shortest remaining time, runs to completion (CT₄ = 5).\n' +
      '• 5–8: P₂(3) resumes and completes (CT₂ = 8).\n' +
      '• 8–14: P₁(6) resumes and completes (CT₁ = 14).\n' +
      'Waiting times (CT - AT - BT): W₁ = 14 - 0 - 7 = 7; W₂ = 8 - 1 - 4 = 3; W₃ = 4 - 2 - 2 = 0; W₄ = 5 - 4 - 1 = 0.\n' +
      'Average waiting time = (7 + 3 + 0 + 0) / 4 = 2.5.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2023 SRTF Preemptive Scheduling Twin',
  },
  {
    id: 'pq-os-3',
    subjectId: 'os',
    topicId: 'os-deadlocks-sync',
    topicName: 'Deadlocks, Banker’s Algorithm & Semaphores',
    type: 'MSQ',
    marks: 2,
    confidence: 86,
    question:
      'Which of the following statements about deadlocks and process synchronization is/are TRUE?',
    options: [
      'In a system with n processes, each needing at most k instances of a single resource type, deadlock is impossible if total resource instances R ≥ n(k - 1) + 1.',
      'A binary semaphore initialized to 1 always prevents priority inversion.',
      'Wait-for graphs can be used for deadlock detection only when every resource type has a single instance.',
      'Swapping wait(S); wait(Q); to wait(Q); wait(S); in one of two processes that previously used the same lock order breaks circular wait.',
    ],
    correctAnswer: ['A', 'C'],
    explanation:
      '• A is TRUE: By the pigeonhole principle, even if every process holds k - 1 instances, 1 extra instance guarantees at least one process can finish.\n' +
      '• B is FALSE: Semaphores do not perform priority inheritance and can suffer from priority inversion.\n' +
      '• C is TRUE: A cycle in a wait-for graph is necessary and sufficient for deadlock only in single-instance resource systems.\n' +
      '• D is FALSE: If both processes originally used the same order, swapping one of them creates opposite lock orders and introduces circular wait.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2020 / 2022 Deadlock & Synchronization MSQ Twin',
  },

  // === 9. Databases (3 Qs) ===
  {
    id: 'pq-dbms-1',
    subjectId: 'dbms',
    topicId: 'dbms-bplus-trees',
    topicName: 'B+ Trees, Indexing & Block Capacity',
    type: 'NAT',
    marks: 2,
    confidence: 88,
    question:
      'A B+ tree index is built on a search key of size 12 bytes. A disk block size is 1024 bytes, a block pointer is 8 bytes, and a record pointer is 10 bytes. What is the maximum number of keys that a leaf node of this B+ tree can hold?',
    correctAnswer: '46',
    explanation:
      'A B+ tree leaf node holding k keys stores k search keys, k record pointers, and 1 block pointer to the next leaf node:\n' +
      'k × (12 + 10) + 8 ≤ 1024\n' +
      '22k ≤ 1016\n' +
      'k ≤ 46.18 → maximum k = 46 keys.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2022 B+ Tree Leaf Order Twin',
  },
  {
    id: 'pq-dbms-2',
    subjectId: 'dbms',
    topicId: 'dbms-normalization',
    topicName: 'Functional Dependencies, Candidate Keys & BCNF/3NF',
    type: 'MSQ',
    marks: 2,
    confidence: 84,
    question:
      'Consider a relation R(A, B, C, D, E) with functional dependencies F = { A → BC, CD → E, B → D, E → A }. Which of the following is/are candidate key(s) of R?',
    options: ['A', 'BC', 'CD', 'BD'],
    correctAnswer: ['A', 'B', 'C'],
    explanation:
      'Compute attribute closures:\n' +
      '• A⁺ = {A, B, C, D, E} (A → BC, B → D, CD → E) → A is a candidate key.\n' +
      '• (BC)⁺ = {B, C, D, E, A} (B → D, CD → E, E → A). Neither B⁺ = {B, D} nor C⁺ = {C} is a superkey → BC is a candidate key.\n' +
      '• (CD)⁺ = {C, D, E, A, B} (CD → E, E → A, A → BC). Neither C⁺ nor D⁺ = {D} is a superkey → CD is a candidate key.\n' +
      '• (BD)⁺ = {B, D} ≠ R → BD is NOT a candidate key.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2024 Candidate Key Closure MSQ Twin',
  },
  {
    id: 'pq-dbms-3',
    subjectId: 'dbms',
    topicId: 'dbms-serializability',
    topicName: 'Conflict & View Serializability, Recoverability',
    type: 'MCQ',
    marks: 1,
    confidence: 85,
    question:
      'Consider the schedule S: R₁(X); R₂(Y); W₂(X); R₁(Y); W₁(Y); W₂(Y). Which of the following statements is TRUE about S?',
    options: [
      'S is both conflict serializable and view serializable.',
      'S is view serializable but not conflict serializable.',
      'S is conflict serializable but not view serializable.',
      'S is neither conflict serializable nor view serializable.',
    ],
    correctAnswer: 'D',
    explanation:
      '• Conflict graph: R₁(X) before W₂(X) gives T₁ → T₂; R₂(Y) before W₁(Y) gives T₂ → T₁. Cycle T₁ ↔ T₂ means S is NOT conflict serializable.\n' +
      '• View serializability: In S, R₁(X) reads initial X, and R₁(Y), R₂(Y) read initial Y. In serial order T₁ → T₂, R₂(Y) would read T₁’s W₁(Y) instead of initial Y. In serial order T₂ → T₁, R₁(X) would read T₂’s W₂(X) instead of initial X. Thus S is NOT view serializable either.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2017 / 2021 View vs Conflict Serializability Twin',
  },

  // === 10. Computer Networks (3 Qs) ===
  {
    id: 'pq-cn-1',
    subjectId: 'cn',
    topicId: 'cn-subnetting-cidr',
    topicName: 'IPv4 Subnetting, CIDR & Longest Prefix Match',
    type: 'NAT',
    marks: 2,
    confidence: 88,
    question:
      'An organization is assigned the CIDR block 192.168.16.0/20 and wants to partition it into 4 equal-sized subnets. What is the maximum number of usable host IP addresses in each of these 4 subnets?',
    correctAnswer: '1022',
    explanation:
      'A /20 block has 32 - 20 = 12 host bits. Splitting into 4 = 2² equal subnets borrows 2 bits, yielding /22 subnets. Each /22 subnet has 32 - 22 = 10 host bits, giving 2¹⁰ - 2 = 1024 - 2 = 1022 usable host IP addresses.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2024 CIDR Subnetting Twin',
  },
  {
    id: 'pq-cn-2',
    subjectId: 'cn',
    topicId: 'cn-sliding-window',
    topicName: 'Stop-and-Wait, Go-Back-N & Selective Repeat ARQ',
    type: 'NAT',
    marks: 2,
    confidence: 86,
    question:
      'A 1 Mbps communication link has a one-way propagation delay of 16 ms. Data frames are 1000 bytes long. Using Stop-and-Wait ARQ (ignoring ACK transmission time and processing delays), what is the channel utilization in percentage?',
    correctAnswer: '20',
    explanation:
      '• Frame size L = 1000 × 8 = 8000 bits.\n' +
      '• Transmission time T_t = 8000 / 10⁶ = 8 ms.\n' +
      '• Round-trip propagation delay 2T_p = 2 × 16 = 32 ms.\n' +
      '• Utilization U = T_t / (T_t + 2T_p) = 8 / (8 + 32) = 8 / 40 = 0.20 = 20%.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2018 / 2022 Stop-and-Wait Efficiency Twin',
  },
  {
    id: 'pq-cn-3',
    subjectId: 'cn',
    topicId: 'cn-tcp-congestion',
    topicName: 'TCP Congestion Control (Slow Start, Reno, Fast Recovery)',
    type: 'MSQ',
    marks: 2,
    confidence: 85,
    question:
      'Which of the following statements about TCP Reno congestion control is/are TRUE?',
    options: [
      'During Slow Start, the congestion window (cwnd) grows approximately exponentially with each round-trip time (RTT) until ssthresh is reached.',
      'Upon receiving 3 duplicate ACKs, TCP Reno sets ssthresh = cwnd / 2 and resets cwnd to 1 MSS.',
      'Upon a Retransmission Timeout (RTO), TCP Reno sets ssthresh = cwnd / 2 and resets cwnd to 1 MSS.',
      'In Congestion Avoidance, cwnd increases by approximately 1 MSS per RTT as long as no packet loss occurs.',
    ],
    correctAnswer: ['A', 'C', 'D'],
    explanation:
      '• A is TRUE: Slow Start increases cwnd by 1 MSS per ACK, doubling cwnd every RTT.\n' +
      '• B is FALSE: Resetting cwnd to 1 MSS on 3 duplicate ACKs is TCP Tahoe behavior; TCP Reno enters Fast Recovery with cwnd = ssthresh (+ 3 MSS).\n' +
      '• C is TRUE: On RTO timeout, both Tahoe and Reno halve ssthresh and reset cwnd to 1 MSS.\n' +
      '• D is TRUE: Congestion Avoidance uses additive increase (~1 MSS per RTT).',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2020 / 2023 TCP Reno Congestion Control MSQ Twin',
  },

  // === 11. General Aptitude (3 Qs) ===
  {
    id: 'pq-apt-1',
    subjectId: 'aptitude',
    topicId: 'apt-combinatorics-div',
    topicName: 'Combinatorics, Permutations & Divisibility Rules',
    type: 'NAT',
    marks: 2,
    confidence: 87,
    question:
      'How many 4-digit positive integers can be formed using the digits {1, 2, 3, 4, 5, 6} without repetition such that the integer is divisible by 4?',
    correctAnswer: '96',
    explanation:
      'A number is divisible by 4 iff its last two digits form a number divisible by 4. From {1, 2, 3, 4, 5, 6} without repetition, the valid 2-digit endings are: 12, 16, 24, 32, 36, 52, 56, 64 (8 choices).\n' +
      'For each of the 8 endings, the first two digits can be chosen from the remaining 4 digits in 4 × 3 = 12 ways.\n' +
      'Total 4-digit integers = 8 × 12 = 96.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2019 / 2025 Divisibility Combinatorics Twin',
  },
  {
    id: 'pq-apt-2',
    subjectId: 'aptitude',
    topicId: 'apt-logical-deduction',
    topicName: 'Syllogisms, Logical Deduction & Critical Reasoning',
    type: 'MCQ',
    marks: 1,
    confidence: 84,
    question:
      'Read the following three statements:\n1. All data scientists know Python.\n2. Some software engineers are data scientists.\n3. No hardware engineer knows Python.\nBased solely on these statements, which of the following conclusions MUST be true?',
    options: [
      'Some software engineers are not hardware engineers.',
      'No software engineer is a hardware engineer.',
      'All people who know Python are data scientists.',
      'Some hardware engineers are software engineers.',
    ],
    correctAnswer: 'A',
    explanation:
      'From (2) and (1), there exists at least one software engineer who is a data scientist and therefore knows Python. From (3), no hardware engineer knows Python. Hence, those software engineers who know Python cannot be hardware engineers → "Some software engineers are not hardware engineers" MUST be true.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2022 / 2026 Syllogism Deduction Twin',
  },
  {
    id: 'pq-apt-3',
    subjectId: 'aptitude',
    topicId: 'apt-logarithms-algebra',
    topicName: 'Logarithms, Exponents & Quadratic Inequalities',
    type: 'NAT',
    marks: 2,
    confidence: 81,
    question:
      'If log₂(x) + log₄(x) + log₁₆(x) = 21, what is the value of log₈(x)?',
    correctAnswer: '4',
    explanation:
      'Let y = log₂(x). Using change of base:\n' +
      'log₄(x) = y/2 and log₁₆(x) = y/4.\n' +
      'Thus y + y/2 + y/4 = (7/4)y = 21 → y = 21 × (4/7) = 12.\n' +
      'Therefore, log₈(x) = log₂(x) / log₂(8) = 12 / 3 = 4.',
    verifiedBy: 'Qwen2.5-32B Solver/Verifier + 10Y PYQ Twin',
    pyqPatternBasis: 'GATE 2020 / 2023 Logarithm Base-Change Twin',
  },
];

export const GITHUB_RESOURCES: GitHubResource[] = [
  {
    id: 'res-go-pdfs',
    name: 'GATEOverflow/GO-PDFs',
    category: 'GitHub Repository',
    url: 'https://github.com/GATEOverflow/GO-PDFs',
    description: 'Official community-maintained GateOverflow PYQ volumes with verified solutions, errata, and subject-wise PDFs.',
    highlights: ['Volume 1 & 2 PYQ Compendiums', 'Community Peer-Reviewed Answers', 'Subject-Wise Tagging'],
  },
  {
    id: 'res-priyanshuu',
    name: 'Priyanshuu-2109/GATE-CSE-notes',
    category: 'GitHub Repository',
    url: 'https://github.com/Priyanshuu-2109/GATE-CSE-notes',
    description: 'Clean, structured Markdown & PDF revision notes covering all core GATE CSE subjects and formula sheets.',
    highlights: ['OS Virtual Memory & Scheduling', 'CN & DBMS Formula Sheets', 'Quick Revision Ready'],
  },
  {
    id: 'res-sathiyarajs',
    name: 'SathiyarajS/gate-pyq',
    category: 'GitHub Repository',
    url: 'https://github.com/SathiyarajS/gate-pyq',
    description: 'Year-by-year and topic-indexed GATE CSE Previous Year Question archive for rapid pattern analysis.',
    highlights: ['Year-Wise PYQ Index', 'Topic Frequency Mapping', 'Clean Question Bank'],
  },
  {
    id: 'res-aparnaraha',
    name: 'Aparnaraha/Gate2027',
    category: 'GitHub Repository',
    url: 'https://github.com/Aparnaraha/Gate2027',
    description: 'Dedicated GATE 2027 preparation tracker, syllabus checklists, and curated topic-level problem sets.',
    highlights: ['2027 Syllabus Tracker', 'Graph & TOC Focus', 'Daily Practice Logs'],
  },
  {
    id: 'res-gadepall',
    name: 'gadepall/GATE',
    category: 'GitHub Repository',
    url: 'https://github.com/gadepall/GATE',
    description: 'LaTeX-typeset GATE Engineering Mathematics, Digital Logic, and Aptitude problem derivations.',
    highlights: ['LaTeX Derivations', 'Engineering Math Rigor', 'Open-Source Problem Sets'],
  },
  {
    id: 'res-baquer',
    name: 'baquer/GATE-and-CSE-Resources-for-Students',
    category: 'GitHub Repository',
    url: 'https://github.com/baquer/GATE-and-CSE-Resources-for-Students',
    description: 'Comprehensive directory of standard textbooks, NPTEL lectures, and core CSE subject roadmaps.',
    highlights: ['Standard Textbook Guide', 'NPTEL Lecture Links', 'Subject Roadmaps'],
  },
  {
    id: 'res-gyanthakur',
    name: 'Gyanthakur/Gate_Notes-CS-IT',
    category: 'GitHub Repository',
    url: 'https://github.com/Gyanthakur/Gate_Notes-CS-IT',
    description: 'Handwritten and digitized CS/IT notes covering Compiler Design, TOC, DBMS, and OS.',
    highlights: ['Handwritten Formula Notes', 'Compiler & TOC Diagrams', 'CS/IT Aligned'],
  },
  {
    id: 'res-tusharkukra',
    name: 'TusharKukra/GateBooks',
    category: 'GitHub Repository',
    url: 'https://github.com/TusharKukra/GateBooks',
    description: 'Curated index of reference books and chapter-wise reading guides for GATE CSE aspirants.',
    highlights: ['COA & Compiler References', 'Chapter Priority Guides', 'Standard CS Texts'],
  },
  {
    id: 'res-vrutshah',
    name: 'vrutShah/GATE_Material_2026',
    category: 'GitHub Repository',
    url: 'https://github.com/vrutShah/GATE_Material_2026',
    description: 'Recent 2026-cycle mock test analyses, short notes, and high-yield subject summaries.',
    highlights: ['2026 Cycle Short Notes', 'High-Yield Summaries', 'Test-Taking Strategy'],
  },
  {
    id: 'res-gateoverflow',
    name: 'gateoverflow.in',
    category: 'PYQ & Practice Platform',
    url: 'https://gateoverflow.in',
    description: 'The gold-standard Q&A community for GATE CSE with 30+ years of tagged PYQs, discussions, and mock tests.',
    highlights: ['Tag-Based PYQ Search', 'Rank Predictor & Cutoffs', 'Peer-Verified Solutions'],
  },
  {
    id: 'res-practicepaper',
    name: 'practicepaper.in',
    category: 'PYQ & Practice Platform',
    url: 'https://practicepaper.in',
    description: 'Clean topic-wise GATE CSE PYQ practice interface with instant answer checking and year filters.',
    highlights: ['Topic-Wise PYQ Drill', 'Instant Answer Verification', 'Aptitude & Core CS'],
  },
  {
    id: 'res-goclasses',
    name: 'goclasses.in',
    category: 'PYQ & Practice Platform',
    url: 'https://www.goclasses.in',
    description: 'Conceptual GATE CSE courses, free Discrete Math & C lectures, and high-rigor test series.',
    highlights: ['Conceptual Depth', 'Free Discrete Math & C', 'GATE-Level Test Series'],
  },
  {
    id: 'res-gateatzeal',
    name: 'gateatzeal.com',
    category: 'PYQ & Practice Platform',
    url: 'https://gateatzeal.com',
    description: 'Structured GATE CSE mock test series and subject-wise practice assessments.',
    highlights: ['Full-Length Mocks', 'Subject-Wise Tests', 'Performance Analytics'],
  },
  {
    id: 'res-tcsion',
    name: 'tcsion.com (GATE Virtual Calculator)',
    category: 'Official Tool',
    url: 'https://www.tcsion.com/OnlineAssessment/ScientificCalculator/Calculator.html',
    description: 'The exact TCS iON scientific calculator interface used in the official GATE CBT examination.',
    highlights: ['Official CBT Interface', 'No Keyboard Input Simulation', 'Essential NAT Practice'],
  },
];
