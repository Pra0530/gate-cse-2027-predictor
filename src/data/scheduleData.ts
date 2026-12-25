import type { SubjectId } from "./gateData";

export type SchedulePhase =
  | "Phase 1: Top Priority (Q1–Q41)"
  | "Phase 2: High-Yield Pass (Q42–Q82)"
  | "Phase 3: Complete Mastery (Q83–Q123)"
  | "Phase 4: Mock Tests & Revision";

export interface ScheduleDay {
  day: number;
  date: string; // YYYY-MM-DD
  label: string; // e.g., "Dec 26"
  phase: SchedulePhase;
  subjectId: SubjectId | "all";
  subjectName: string;
  questionStart: number; // 1-indexed inclusive (0 for mock/revision days)
  questionEnd: number;   // 1-indexed inclusive (0 for mock/revision days)
  questionCount: number;
  focusNote: string;
  isMockDay: boolean;
}

const ORDERED_SUBJECTS: { id: SubjectId; name: string; focus1: string; focus2: string; focus3: string }[] = [
  {
    id: "algo",
    name: "Algorithms",
    focus1: "Start with Graphs (BFS, DFS, Dijkstra, MST, Topo Sort) + 3 new 2027 predicted Qs",
    focus2: "Recurrence relations, Master Theorem, Divide & Conquer, Greedy",
    focus3: "Dynamic Programming variants, sorting lower bounds, asymptotic traps",
  },
  {
    id: "os",
    name: "Operating Systems",
    focus1: "Virtual Memory, TLB Effective Access Time, Page Replacement + 2027 predicted Qs",
    focus2: "CPU Scheduling (FCFS, SJF, SRTF, RR) & Deadlocks / Banker's Algorithm",
    focus3: "Semaphores, Synchronization, Fork/Exec & Disk Scheduling",
  },
  {
    id: "cn",
    name: "Computer Networks",
    focus1: "IPv4/CIDR Subnetting, Sliding Window (GBN/SR) + 2027 predicted Qs",
    focus2: "MAC Protocols (CSMA/CD, ALOHA) & Data Transmission/Propagation Delays",
    focus3: "TCP Congestion Control, Routing (DV/LS), Application Layer",
  },
  {
    id: "dbms",
    name: "Databases (DBMS)",
    focus1: "Relational Model, SQL (GROUP BY/HAVING), Functional Dependencies + 2027 predicted Qs",
    focus2: "Normalization (1NF–BCNF), Candidate Keys & Lossless/Dependency Preservation",
    focus3: "B/B+ Trees, Conflict Serializability & Concurrency Protocols",
  },
  {
    id: "math",
    name: "Engineering & Discrete Math",
    focus1: "Matrix Algebra, Eigenvalues, LU Decomposition + 2027 predicted Qs",
    focus2: "Probability Theory, Conditional Probability & Distributions",
    focus3: "Planarity, Euler Graphs, Propositional/FOL Logic & Combinatorics",
  },
  {
    id: "coa",
    name: "COA",
    focus1: "Cache Mapping (Direct/Associative/Set), Hit/Miss Ratio + 2027 predicted Qs",
    focus2: "Pipeline Hazards (Structural, Data, Control) & Speedup",
    focus3: "IEEE 754 Floating Point, Addressing Modes & I/O/DMA",
  },
  {
    id: "toc",
    name: "Theory of Computation",
    focus1: "Finite Automata (DFA/NFA minimization) & Regular Expressions + 2027 predicted Qs",
    focus2: "Pumping Lemma, Closure Properties & Context-Free Grammars",
    focus3: "Decidability, Undecidability, Reductions & Turing Machines",
  },
  {
    id: "pds",
    name: "C & Data Structures",
    focus1: "Binary Trees, Traversals, BST/AVL, Heaps + 2027 predicted Qs",
    focus2: "Functions, Parameter Passing, Pointers & Recursion Output",
    focus3: "Arrays, Linked Lists, Stacks/Queues & Hashing",
  },
  {
    id: "digital",
    name: "Digital Logic",
    focus1: "Boolean Algebra, K-Maps with Don't-Cares + 2027 predicted Qs",
    focus2: "Number Systems, 2's Complement & Arithmetic Circuits",
    focus3: "Sequential Circuits, Flip-Flops, Counters & MUX/Decoders",
  },
  {
    id: "cd",
    name: "Compiler Design",
    focus1: "FIRST/FOLLOW sets, Top-Down Parsing (LL(1)) + 2027 predicted Qs",
    focus2: "Bottom-Up Parsing (LR(0), SLR, LALR, CLR) & Conflicts",
    focus3: "Syntax-Directed Translation, Intermediate Code & Liveness",
  },
  {
    id: "aptitude",
    name: "General Aptitude",
    focus1: "Probability, Combinatorics & Quantitative Ratios + 2027 predicted Qs",
    focus2: "Verbal Deductions, Analogies & Critical Reasoning",
    focus3: "Spatial Aptitude, Geometry & Data Interpretation",
  },
];

const START_DATE = new Date("2026-12-26T00:00:00+05:30");

function formatDayDate(dayOffset: number): { iso: string; label: string } {
  const d = new Date(START_DATE.getTime() + dayOffset * 86400000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return {
    iso: `${year}-${month}-${day}`,
    label: `${months[d.getMonth()]} ${d.getDate()}`,
  };
}

function buildSchedule(): ScheduleDay[] {
  const days: ScheduleDay[] = [];
  let offset = 0;

  // Phase 1: Q1..Q41 (Days 1..11)
  for (const s of ORDERED_SUBJECTS) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 1: Top Priority (Q1–Q41)",
      subjectId: s.id,
      subjectName: s.name,
      questionStart: 1,
      questionEnd: 41,
      questionCount: 41,
      focusNote: s.focus1,
      isMockDay: false,
    });
  }

  // Phase 2: Q42..Q82 (Days 12..22)
  for (const s of ORDERED_SUBJECTS) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 2: High-Yield Pass (Q42–Q82)",
      subjectId: s.id,
      subjectName: s.name,
      questionStart: 42,
      questionEnd: 82,
      questionCount: 41,
      focusNote: s.focus2,
      isMockDay: false,
    });
  }

  // Phase 3: Q83..Q123 (Days 23..33)
  for (const s of ORDERED_SUBJECTS) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 3: Complete Mastery (Q83–Q123)",
      subjectId: s.id,
      subjectName: s.name,
      questionStart: 83,
      questionEnd: 123,
      questionCount: 41,
      focusNote: s.focus3,
      isMockDay: false,
    });
  }

  // Phase 4: Days 34..43 (Jan 28 - Feb 6) — Mock Tests & Revision
  const finalPlans = [
    { name: "Full Live Mock #1 (Mixed CS)", note: "Take a timed Live Example Test + analyze every wrong/skipped question." },
    { name: "Revision: OS + COA + Digital", note: "Re-solve marked errors + formula sheet for TLB, Cache, Pipelines & K-Maps." },
    { name: "Full Live Mock #2 (Mixed CS)", note: "Practice mouse-only entry on TCS iON Virtual Calculator during NATs." },
    { name: "Revision: Algorithms (Graphs) + PDS", note: "Review Shortest Paths, MST, Recurrences, Trees & C pointer traps." },
    { name: "Full Live Mock #3 (Mixed CS)", note: "Take test in your actual GATE time slot (9:30 AM or 2:30 PM)." },
    { name: "Revision: CN + DBMS", note: "Subnetting, Sliding Window, TCP, Normalization, SQL & B+ Trees." },
    { name: "Full Live Mock #4 (Mixed CS)", note: "Strict 3-hour stamina practice; log silly calculation mistakes." },
    { name: "Revision: TOC + CD + Math", note: "DFA/NFA, Decidability, LL(1)/LR, Eigenvalues & Probability." },
    { name: "Final Predicted 33 Qs Sprint", note: "Re-attempt all 33 newly synthesized 2027 questions + 15 Aptitude Qs." },
    { name: "Light Formula Review & Rest", note: "Skim error notebook only. Sleep well before GATE 2027 (Feb 7/8)!" },
  ];

  for (const plan of finalPlans) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 4: Mock Tests & Revision",
      subjectId: "all",
      subjectName: plan.name,
      questionStart: 0,
      questionEnd: 0,
      questionCount: 0,
      focusNote: plan.note,
      isMockDay: true,
    });
  }

  return days;
}

export const SCHEDULE_DAYS: ScheduleDay[] = buildSchedule();
export const TOTAL_SCHEDULE_QUESTIONS = SCHEDULE_DAYS.reduce(
  (sum, d) => sum + d.questionCount,
  0
);
