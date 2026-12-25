import type { SubjectId } from "./gateData";

export type SchedulePhase =
  | "Phase 1: Core MSQ/NAT & Predicted"
  | "Phase 2: High-Yield Core Pass"
  | "Phase 3: Final Core Mastery"
  | "Phase 4: 3-Hr Mocks & Error Log";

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
  estimatedTime: string; // Always <= 3h 00m
  focusNote: string;
  isMockDay: boolean;
}

export const SUBJECT_CORE_COUNTS: Record<SubjectId, number> = {
  math: 90,
  aptitude: 75,
  pds: 75,
  algo: 75,
  os: 75,
  cn: 60,
  coa: 60,
  dbms: 60,
  toc: 60,
  digital: 60,
  cd: 30,
};

export const DAILY_3HR_ROUTINE = [
  { slot: "0:00 – 0:15", duration: "15m", title: "Formula Warm-up", desc: "Skim top Repeated Models & Concept Hints for today's subject." },
  { slot: "0:15 – 1:00", duration: "45m", title: "Sprint Block 1", desc: "Solve first 10 core Qs (use Submit → View Result + Concept Hint)." },
  { slot: "1:00 – 1:05", duration: "5m", title: "Shinchan Break + Water", desc: "Stretch, relax eyes & sip water (30m timer reminder)." },
  { slot: "1:05 – 1:55", duration: "50m", title: "Sprint Block 2", desc: "Solve next 10 core Qs (focus on MSQ/NAT precision)." },
  { slot: "1:55 – 2:00", duration: "5m", title: "Shinchan Break + Water", desc: "Quick smile & deep breaths with Shiro." },
  { slot: "2:00 – 2:35", duration: "35m", title: "Sprint Block 3", desc: "Finish remaining 5–10 core Qs + re-attempt missed ones." },
  { slot: "2:35 – 3:00", duration: "25m", title: "Error-Log Wrap-up", desc: "Write 2–3 key traps/formulas. Stop at 3 hrs — zero burnout!" },
] as const;

const ORDERED_SUBJECTS: {
  id: SubjectId;
  name: string;
  chunk: number;
  est: string;
  focus1: string;
  focus2: string;
  focus3: string;
}[] = [
  {
    id: "algo",
    name: "Algorithms",
    chunk: 25,
    est: "2h 45m",
    focus1: "Graphs first (BFS, DFS, Dijkstra, MST) + 3 new 2027 predicted Qs & real MSQ/NATs",
    focus2: "Recurrences, Master Theorem, Divide & Conquer, Greedy",
    focus3: "Dynamic Programming & high-yield asymptotic lower bounds",
  },
  {
    id: "os",
    name: "Operating Systems",
    chunk: 25,
    est: "2h 45m",
    focus1: "Virtual Memory, TLB EMAT, Page Replacement + 2027 predicted Qs & MSQ/NATs",
    focus2: "CPU Scheduling (FCFS/SJF/SRTF/RR) & Deadlocks / Banker's",
    focus3: "Semaphores, Synchronization, Fork/Exec & Disk Scheduling",
  },
  {
    id: "cn",
    name: "Computer Networks",
    chunk: 20,
    est: "2h 30m",
    focus1: "IPv4/CIDR Subnetting, Sliding Window (GBN/SR) + 2027 predicted Qs & MSQ/NATs",
    focus2: "MAC Protocols (CSMA/CD, ALOHA) & Transmission/Propagation Delays",
    focus3: "TCP Congestion Control & Routing algorithms",
  },
  {
    id: "dbms",
    name: "Databases (DBMS)",
    chunk: 20,
    est: "2h 30m",
    focus1: "SQL (GROUP BY/HAVING), Relational Algebra + 2027 predicted Qs & MSQ/NATs",
    focus2: "Normalization (1NF–BCNF), Candidate Keys & Minimal Cover",
    focus3: "B/B+ Trees & Conflict Serializability",
  },
  {
    id: "math",
    name: "Engineering & Discrete Math",
    chunk: 30,
    est: "3h 00m",
    focus1: "Matrix Algebra, Eigenvalues, LU Decomposition + 2027 predicted Qs & MSQ/NATs",
    focus2: "Probability Theory, Conditional Probability & Distributions",
    focus3: "Planarity, Euler Graphs, Propositional/FOL Logic & Combinatorics",
  },
  {
    id: "coa",
    name: "COA",
    chunk: 20,
    est: "2h 30m",
    focus1: "Cache Mapping (Direct/Associative/Set) + 2027 predicted Qs & MSQ/NATs",
    focus2: "Pipeline Hazards (Structural, Data, Control) & Speedup",
    focus3: "IEEE 754 Floating Point & Addressing Modes",
  },
  {
    id: "toc",
    name: "Theory of Computation",
    chunk: 20,
    est: "2h 15m",
    focus1: "DFA/NFA Minimization & Regular Expressions + 2027 predicted Qs & MSQ/NATs",
    focus2: "Pumping Lemma, Closure Properties & CFG Ambiguity",
    focus3: "Decidability, Undecidability & Turing Machines",
  },
  {
    id: "pds",
    name: "C & Data Structures",
    chunk: 25,
    est: "2h 30m",
    focus1: "Binary Trees, Traversals, BST/AVL, Heaps + 2027 predicted Qs & MSQ/NATs",
    focus2: "C Pointers, Functions, Parameter Passing & Recursion Output",
    focus3: "Arrays, Stacks/Queues, Linked Lists & Hashing",
  },
  {
    id: "digital",
    name: "Digital Logic",
    chunk: 20,
    est: "2h 00m",
    focus1: "Boolean Algebra, K-Maps & Don't-Cares + 2027 predicted Qs & MSQ/NATs",
    focus2: "Number Systems, 2's Complement & Arithmetic Circuits",
    focus3: "Sequential Circuits, Flip-Flops, Counters & MUX",
  },
  {
    id: "cd",
    name: "Compiler Design",
    chunk: 10,
    est: "1h 30m",
    focus1: "FIRST/FOLLOW & LL(1) Parsing + 2027 predicted Qs & MSQ/NATs (+ formula recap)",
    focus2: "LR(0), SLR, LALR, CLR Parsing & Conflicts (+ grammar practice)",
    focus3: "SDT, Three-Address Code & Liveness Analysis (+ error log)",
  },
  {
    id: "aptitude",
    name: "General Aptitude",
    chunk: 25,
    est: "2h 15m",
    focus1: "Probability, Combinatorics & Quantitative Ratios + 2027 predicted Qs & MSQ/NATs",
    focus2: "Numerical Word Problems, Logarithms & Data Interpretation",
    focus3: "Spatial Aptitude, Geometry & Critical Reasoning (zero low-yield vocab!)",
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

  // Phase 1 (Days 1-11): 1st chunk
  for (const s of ORDERED_SUBJECTS) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 1: Core MSQ/NAT & Predicted",
      subjectId: s.id,
      subjectName: s.name,
      questionStart: 1,
      questionEnd: s.chunk,
      questionCount: s.chunk,
      estimatedTime: s.est,
      focusNote: s.focus1,
      isMockDay: false,
    });
  }

  // Phase 2 (Days 12-22): 2nd chunk
  for (const s of ORDERED_SUBJECTS) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 2: High-Yield Core Pass",
      subjectId: s.id,
      subjectName: s.name,
      questionStart: s.chunk + 1,
      questionEnd: s.chunk * 2,
      questionCount: s.chunk,
      estimatedTime: s.est,
      focusNote: s.focus2,
      isMockDay: false,
    });
  }

  // Phase 3 (Days 23-33): 3rd chunk
  for (const s of ORDERED_SUBJECTS) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 3: Final Core Mastery",
      subjectId: s.id,
      subjectName: s.name,
      questionStart: s.chunk * 2 + 1,
      questionEnd: s.chunk * 3,
      questionCount: s.chunk,
      estimatedTime: s.est,
      focusNote: s.focus3,
      isMockDay: false,
    });
  }

  // Phase 4 (Days 34-43): Strictly <= 3h/day mocks & revision
  const finalPlans = [
    { name: "Live Mock #1 + Error Review", est: "2h 30m", note: "Take Live Test (35m) + Random 15-Q Mock + log every mistake." },
    { name: "Revision: OS + COA + Digital", est: "2h 30m", note: "Re-solve missed TLB, Cache, Pipeline & K-Map formulas only." },
    { name: "Live Mock #2 (Calc Practice)", est: "2h 30m", note: "Mouse-only NAT practice on TCS iON Virtual Calculator." },
    { name: "Revision: Graphs + PDS", est: "2h 45m", note: "Review Shortest Paths, MST, Recurrences, Trees & C pointer traps." },
    { name: "Live Mock #3 (Exam Time Slot)", est: "3h 00m", note: "Run timed mock in your actual GATE slot (9:30 AM or 2:30 PM)." },
    { name: "Revision: CN + DBMS", est: "2h 30m", note: "CIDR, Sliding Window, TCP, Normalization, SQL & B+ Trees." },
    { name: "Live Mock #4 (Full Accuracy Check)", est: "3h 00m", note: "Zero guesswork on MCQs; maximize MSQ/NAT accuracy." },
    { name: "Revision: TOC + CD + Math", est: "2h 30m", note: "DFA/NFA, Decidability, LL(1)/LR, Eigenvalues & Probability." },
    { name: "Top 33 Predicted Qs Final Sprint", est: "2h 15m", note: "Re-attempt all 33 newly synthesized 2027 predicted questions." },
    { name: "Light Formula Skim & Rest", est: "1h 00m", note: "Calm skim of error notebook only. Sleep early before GATE 2027!" },
  ];

  for (const plan of finalPlans) {
    const dt = formatDayDate(offset++);
    days.push({
      day: offset,
      date: dt.iso,
      label: dt.label,
      phase: "Phase 4: 3-Hr Mocks & Error Log",
      subjectId: "all",
      subjectName: plan.name,
      questionStart: 0,
      questionEnd: 0,
      questionCount: 0,
      estimatedTime: plan.est,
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
