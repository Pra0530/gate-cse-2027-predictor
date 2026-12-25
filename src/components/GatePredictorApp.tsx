"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  BrainCircuit,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Droplets,
  ExternalLink,
  Flame,
  GitBranch,
  Heart,
  Layers,
  Repeat,
  Search,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import {
  GITHUB_RESOURCES,
  PREDICTED_QUESTIONS,
  PredictedQuestion,
  QuestionType,
  SUBJECTS,
  SubjectId,
  TOPIC_PREDICTIONS,
  TopicPrediction,
  YEARS_AXIS,
} from "../data/gateData";
import {
  SCHEDULE_DAYS,
  ScheduleDay,
  TOTAL_SCHEDULE_QUESTIONS,
} from "../data/scheduleData";
import LiveMockTest from "./LiveMockTest";
import { cleanQuestionText } from "../utils/formatQuestion";
import {
  DoraemonReaction,
  DoraemonReactionToast,
  ShinchanBreakModal,
  WaterReminderModal,
  createDoraemonReaction,
} from "./StudyCompanions";

type ActiveTab = "schedule" | "test" | "questions" | "topics" | "resources" | "architecture";

interface BankQuestion {
  id: string;
  subjectId: SubjectId;
  topicName: string;
  year?: number;
  type: QuestionType;
  marks: 1 | 2;
  confidence: number;
  category: string;
  question: string;
  options?: string[] | null;
  correctAnswer: string | string[];
  explanation: string;
  sourceUrl?: string;
  pyqPatternBasis?: string;
  verifiedBy?: string;
}

interface RepeatedModel {
  topic: string;
  totalAppearances: number;
  yearsAppeared: number;
  recentYears: number[];
  recencyYears: number;
  predictedProb2027: number;
}

function formatBadgeColor(type: QuestionType) {
  switch (type) {
    case "MCQ":
      return "bg-sky-500/15 text-sky-300 border-sky-500/30";
    case "MSQ":
      return "bg-purple-500/15 text-purple-300 border-purple-500/30";
    case "NAT":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  }
}

function heatCellClass(val: number) {
  if (val >= 2) return "bg-emerald-500 text-slate-950 font-bold";
  if (val === 1) return "bg-emerald-500/40 text-emerald-100 border border-emerald-500/50";
  return "bg-slate-800/80 text-slate-500 border border-slate-700/60";
}

function QuestionCard({
  q,
  indexNum,
  onSolved,
}: {
  q: BankQuestion;
  indexNum?: number;
  onSolved: (isCorrect: boolean, topicName: string) => void;
}) {
  const [selectedMcq, setSelectedMcq] = useState<string>("");
  const [selectedMsq, setSelectedMsq] = useState<string[]>([]);
  const [natInput, setNatInput] = useState<string>("");
  const [checked, setChecked] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  const optionLetters = ["A", "B", "C", "D"];

  const isCorrect = useMemo(() => {
    if (!checked) return false;
    if (q.type === "MCQ") {
      return selectedMcq === String(q.correctAnswer).toUpperCase();
    }
    if (q.type === "MSQ") {
      const expected = Array.isArray(q.correctAnswer)
        ? [...q.correctAnswer].map((x) => x.toUpperCase()).sort()
        : [String(q.correctAnswer).toUpperCase()];
      const actual = [...selectedMsq].sort();
      return (
        expected.length === actual.length &&
        expected.every((val, idx) => val === actual[idx])
      );
    }
    const cleanInput = natInput.trim();
    const expectedStr = String(q.correctAnswer).trim();
    if (cleanInput === expectedStr) return true;
    const numIn = Number(cleanInput);
    const numExp = Number(expectedStr);
    if (!Number.isNaN(numIn) && !Number.isNaN(numExp) && cleanInput !== "") {
      return Math.abs(numIn - numExp) <= 0.02;
    }
    return false;
  }, [checked, natInput, q.correctAnswer, q.type, selectedMcq, selectedMsq]);

  const toggleMsq = (letter: string) => {
    if (checked) return;
    setSelectedMsq((prev) =>
      prev.includes(letter) ? prev.filter((x) => x !== letter) : [...prev, letter]
    );
  };

  const reset = () => {
    setSelectedMcq("");
    setSelectedMsq([]);
    setNatInput("");
    setChecked(false);
    setShowExplanation(false);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm transition hover:border-slate-700">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {indexNum !== undefined && (
            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-slate-200">
              Q{indexNum}
            </span>
          )}
          <span
            className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${formatBadgeColor(
              q.type
            )}`}
          >
            {q.type}
          </span>
          <span className="rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
            {q.marks} {q.marks === 1 ? "Mark" : "Marks"}
          </span>
          {q.year && (
            <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-xs text-slate-300">
              GATE {q.year}
            </span>
          )}
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
              q.category === "2027 Predicted Synthesis"
                ? "border border-indigo-500/30 bg-indigo-500/20 text-indigo-300"
                : q.category === "Most Repeated Model"
                ? "border border-rose-500/30 bg-rose-500/15 text-rose-300"
                : "border border-slate-700 bg-slate-800 text-slate-300"
            }`}
          >
            {q.category}
          </span>
          <span className="text-xs font-medium text-indigo-300">{q.topicName}</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
          <Sparkles className="h-3 w-3" />
          {q.confidence}% Model Score
        </span>
      </div>

      <p className="mb-4 whitespace-pre-line text-sm leading-relaxed text-slate-100">
        {cleanQuestionText(q.question)}
      </p>

      {q.options && q.options.length > 0 && (q.type === "MCQ" || q.type === "MSQ") && (
        <div className="mb-4 space-y-2">
          {q.options.map((opt, idx) => {
            const letter = optionLetters[idx] || String(idx + 1);
            const isSelected =
              q.type === "MCQ"
                ? selectedMcq === letter
                : selectedMsq.includes(letter);

            const expectedArr = Array.isArray(q.correctAnswer)
              ? q.correctAnswer.map((x) => x.toUpperCase())
              : [String(q.correctAnswer).toUpperCase()];
            const isOptionCorrect = expectedArr.includes(letter);

            let borderClass = "border-slate-800 bg-slate-950/60 hover:border-slate-700";
            if (checked) {
              if (isOptionCorrect) {
                borderClass = "border-emerald-500/60 bg-emerald-500/10 text-emerald-200";
              } else if (isSelected && !isOptionCorrect) {
                borderClass = "border-rose-500/60 bg-rose-500/10 text-rose-200";
              }
            } else if (isSelected) {
              borderClass = "border-indigo-500 bg-indigo-500/15 text-indigo-100";
            }

            return (
              <button
                key={letter}
                type="button"
                disabled={checked}
                onClick={() =>
                  q.type === "MCQ" ? setSelectedMcq(letter) : toggleMsq(letter)
                }
                className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${borderClass}`}
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-600 font-mono text-xs font-semibold">
                  {letter}
                </span>
                <span>{cleanQuestionText(opt)}</span>
              </button>
            );
          })}
        </div>
      )}

      {q.type === "NAT" && (
        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-medium text-slate-400">
            Enter Numerical Answer (NAT):
          </label>
          <input
            type="text"
            disabled={checked}
            value={natInput}
            onChange={(e) => setNatInput(e.target.value)}
            placeholder="e.g., 42 or 3.14"
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
        <div className="flex items-center gap-2">
          {!checked ? (
            <button
              type="button"
              onClick={() => {
                setChecked(true);
                setShowExplanation(true);
                // Compute correctness immediately to trigger Doraemon reaction
                let ok = false;
                if (q.type === "MCQ") {
                  ok = selectedMcq === String(q.correctAnswer).toUpperCase();
                } else if (q.type === "MSQ") {
                  const exp = (Array.isArray(q.correctAnswer)
                    ? q.correctAnswer
                    : [String(q.correctAnswer)]
                  )
                    .map((x) => x.toUpperCase())
                    .sort();
                  const act = [...selectedMsq].sort();
                  ok = exp.length === act.length && exp.every((v, i) => v === act[i]);
                } else {
                  const ci = natInput.trim();
                  const ce = String(q.correctAnswer).trim();
                  if (ci === ce) ok = true;
                  else {
                    const ni = Number(ci);
                    const ne = Number(ce);
                    if (!Number.isNaN(ni) && !Number.isNaN(ne) && ci !== "") {
                      ok = Math.abs(ni - ne) <= 0.02;
                    }
                  }
                }
                onSolved(ok, q.topicName);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
            >
              Try Again
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowExplanation((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700"
          >
            {showExplanation ? (
              <>
                Hide Solution <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                View Solution <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>

        {checked && (
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            {isCorrect ? (
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Correct!
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-rose-400">
                <XCircle className="h-4 w-4" /> Answer:{" "}
                {Array.isArray(q.correctAnswer)
                  ? q.correctAnswer.join(", ")
                  : q.correctAnswer}
              </span>
            )}
          </div>
        )}
      </div>

      {showExplanation && (
        <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/90 p-4 text-xs leading-relaxed text-slate-300">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 text-[11px] text-slate-400">
            <span>
              <strong className="text-slate-200">Answer:</strong>{" "}
              {Array.isArray(q.correctAnswer)
                ? q.correctAnswer.join(", ")
                : q.correctAnswer}
            </span>
            {q.sourceUrl && (
              <a
                href={q.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
              >
                GateOverflow / Source <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <p className="whitespace-pre-line">{cleanQuestionText(q.explanation)}</p>
          {q.verifiedBy && (
            <p className="mt-2 text-[11px] text-emerald-400/90">
              Verified by: {q.verifiedBy}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function TopicRow({ topic }: { topic: TopicPrediction }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-slate-700">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-slate-100">{topic.name}</h3>
            {topic.gapAlert && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                <AlertTriangle className="h-3 w-3" />
                Unasked Gap ({topic.recencyYears}y)
              </span>
            )}
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${formatBadgeColor(
                topic.expectedFormat
              )}`}
            >
              {topic.expectedFormat} · {topic.expectedMarks}M
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {topic.subtopics.map((sub) => (
              <span
                key={sub}
                className="rounded-md bg-slate-800/90 px-2 py-0.5 text-xs text-slate-300"
              >
                {sub}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-slate-500" />
              {topic.sourceRef}
            </span>
            <a
              href={topic.pyqLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 hover:underline"
            >
              Practice PYQs <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Calibrated Prob
              </div>
              <div className="text-lg font-bold text-emerald-400">
                {topic.lgbmProbability}%
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Cox Hazard
              </div>
              <div className="text-lg font-bold text-sky-400">
                {topic.coxHazardScore.toFixed(2)}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[10px] text-slate-500">
              <span>2017</span>
              <span>10-Year Appearance Matrix ({topic.frequency10y}x)</span>
              <span>2026</span>
            </div>
            <div className="grid grid-cols-10 gap-1">
              {topic.appearanceHistory.map((cnt, i) => (
                <div
                  key={`${topic.id}-${YEARS_AXIS[i]}`}
                  title={`${YEARS_AXIS[i]}: ${cnt} appearance(s)`}
                  className={`flex h-6 w-6 items-center justify-center rounded font-mono text-[11px] ${heatCellClass(
                    cnt
                  )}`}
                >
                  {cnt}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const VALID_SUBJECTS: SubjectId[] = [
  "aptitude",
  "math",
  "pds",
  "algo",
  "os",
  "cn",
  "coa",
  "dbms",
  "toc",
  "digital",
  "cd",
];

export default function GatePredictorApp() {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | "all">("algo");
  const [activeTab, setActiveTab] = useState<ActiveTab>("schedule");
  const [onlyGaps, setOnlyGaps] = useState<boolean>(false);
  const [typeFilter, setTypeFilter] = useState<QuestionType | "ALL">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [visibleLimit, setVisibleLimit] = useState<number>(20);
  const [batchRange, setBatchRange] = useState<{ start: number; end: number; day?: number } | null>(null);

  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [phaseFilter, setPhaseFilter] = useState<string>("ALL");

  // Cute study companions state: Doraemon reactions, 10-Q Shinchan break, 30m water reminder
  const [solvedCount, setSolvedCount] = useState<number>(0);
  const [reaction, setReaction] = useState<DoraemonReaction | null>(null);
  const [showBreakModal, setShowBreakModal] = useState<boolean>(false);
  const [waterSeconds, setWaterSeconds] = useState<number>(30 * 60);
  const [showWaterModal, setShowWaterModal] = useState<boolean>(false);

  // 30-minute water reminder countdown
  useEffect(() => {
    const id = setInterval(() => {
      setWaterSeconds((s) => {
        if (s <= 1) {
          setShowWaterModal(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const handleQuestionSolved = (isCorrect: boolean, topicName: string) => {
    setReaction(createDoraemonReaction(isCorrect, topicName));
    setSolvedCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem("gate2027_solved_count", String(next));
      } catch {
        // ignore
      }
      if (next % 10 === 0) {
        setTimeout(() => setShowBreakModal(true), 1800);
      }
      return next;
    });
  };

  const resetWaterTimer = () => {
    setWaterSeconds(30 * 60);
    setShowWaterModal(false);
  };

  const [subjectBank, setSubjectBank] = useState<BankQuestion[]>([]);
  const [bankLoading, setBankLoading] = useState<boolean>(false);
  const [repeatedModels, setRepeatedModels] = useState<Record<string, RepeatedModel[]>>({});

  // Today ISO string in IST for schedule highlight (computed client-side after mount)
  const [todayIso, setTodayIso] = useState<string>("2026-12-26");

  // Load saved schedule progress & deep-link query params
  useEffect(() => {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
    setTodayIso(ist.toISOString().slice(0, 10));

    try {
      const saved = localStorage.getItem("gate2027_completed_days");
      if (saved) setCompletedDays(JSON.parse(saved));
      const savedSolved = Number(localStorage.getItem("gate2027_solved_count") || 0);
      if (!Number.isNaN(savedSolved) && savedSolved > 0) setSolvedCount(savedSolved);
    } catch {
      // ignore storage errors
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab") as ActiveTab | null;
      const subj = params.get("subject");
      const start = Number(params.get("start") || 0);
      const end = Number(params.get("end") || 0);
      const day = Number(params.get("day") || 0);

      if (tab && ["schedule", "test", "questions", "topics", "resources", "architecture"].includes(tab)) {
        setActiveTab(tab);
      }
      if (subj === "all" || (subj && VALID_SUBJECTS.includes(subj as SubjectId))) {
        setSelectedSubject(subj as SubjectId | "all");
      }
      if (start > 0 && end >= start) {
        setBatchRange({ start, end, day: day > 0 ? day : undefined });
        setVisibleLimit(50);
      }
    }
  }, []);

  const toggleDayDone = (dayNum: number) => {
    setCompletedDays((prev) => {
      const next = prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : [...prev, dayNum];
      try {
        localStorage.setItem("gate2027_completed_days", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const openScheduleDay = (d: ScheduleDay) => {
    if (d.isMockDay) {
      setActiveTab("test");
      return;
    }
    setSelectedSubject(d.subjectId);
    setBatchRange({ start: d.questionStart, end: d.questionEnd, day: d.day });
    setCategoryFilter("ALL");
    setTypeFilter("ALL");
    setSearchQuery("");
    setVisibleLimit(50);
    setActiveTab("questions");
  };

  useEffect(() => {
    fetch("/data/repeated-models.json")
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => setRepeatedModels(d))
      .catch(() => setRepeatedModels({}));
  }, []);

  useEffect(() => {
    if (selectedSubject === "all") {
      setSubjectBank([]);
      return;
    }
    setBankLoading(true);
    fetch(`/data/questions/${selectedSubject}.json`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: BankQuestion[]) => {
        setSubjectBank(data);
        setBankLoading(false);
      })
      .catch(() => {
        setSubjectBank([]);
        setBankLoading(false);
      });
  }, [selectedSubject]);

  const currentSubjectInfo = useMemo(
    () => SUBJECTS.find((s) => s.id === selectedSubject) || null,
    [selectedSubject]
  );

  const filteredTopics = useMemo(() => {
    return TOPIC_PREDICTIONS.filter((t) => {
      if (selectedSubject !== "all" && t.subjectId !== selectedSubject) return false;
      if (onlyGaps && !t.gapAlert) return false;
      return true;
    }).sort((a, b) => b.lgbmProbability - a.lgbmProbability);
  }, [selectedSubject, onlyGaps]);

  const combinedQuestions: BankQuestion[] = useMemo(() => {
    const synthesized: BankQuestion[] = PREDICTED_QUESTIONS.filter(
      (q: PredictedQuestion) =>
        selectedSubject === "all" || q.subjectId === selectedSubject
    ).map((q) => ({
      id: q.id,
      subjectId: q.subjectId,
      topicName: q.topicName,
      type: q.type,
      marks: q.marks,
      confidence: q.confidence,
      category: "2027 Predicted Synthesis",
      question: q.question,
      options: q.options || null,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      verifiedBy: q.verifiedBy,
      pyqPatternBasis: q.pyqPatternBasis,
    }));

    return [...synthesized, ...subjectBank];
  }, [selectedSubject, subjectBank]);

  const filteredQuestions = useMemo(() => {
    const indexed = combinedQuestions.map((q, idx) => ({ q, indexNum: idx + 1 }));
    const sliced = batchRange
      ? indexed.filter(
          (item) => item.indexNum >= batchRange.start && item.indexNum <= batchRange.end
        )
      : indexed;
    const qLower = searchQuery.trim().toLowerCase();
    return sliced.filter(({ q }) => {
      if (typeFilter !== "ALL" && q.type !== typeFilter) return false;
      if (categoryFilter !== "ALL" && q.category !== categoryFilter) return false;
      if (
        qLower &&
        !q.question.toLowerCase().includes(qLower) &&
        !q.topicName.toLowerCase().includes(qLower)
      ) {
        return false;
      }
      return true;
    });
  }, [combinedQuestions, batchRange, typeFilter, categoryFilter, searchQuery]);

  const currentRepeatedModels = useMemo(() => {
    if (selectedSubject === "all") return [];
    return repeatedModels[selectedSubject] || [];
  }, [repeatedModels, selectedSubject]);

  const gapCountBySubject = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of TOPIC_PREDICTIONS) {
      if (t.gapAlert) {
        map[t.subjectId] = (map[t.subjectId] || 0) + 1;
      }
    }
    return map;
  }, []);

  const completedQuestionCount = useMemo(() => {
    return SCHEDULE_DAYS.filter((d) => completedDays.includes(d.day)).reduce(
      (s, d) => s + d.questionCount,
      0
    );
  }, [completedDays]);

  const visibleScheduleDays = useMemo(() => {
    if (phaseFilter === "ALL") return SCHEDULE_DAYS;
    return SCHEDULE_DAYS.filter((d) => d.phase.startsWith(phaseFilter));
  }, [phaseFilter]);

  const todaySchedule = useMemo(() => {
    return (
      SCHEDULE_DAYS.find((d) => d.date === todayIso) ||
      SCHEDULE_DAYS[0]
    );
  }, [todayIso]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                GATE CSE 2027 Predictor
              </h1>
              <p className="text-xs text-slate-400">
                43-Day Schedule · 1,353 Questions (123/Subject) · Live CBT Test · ROC-AUC 0.862 · P@30 96.7%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBreakModal(true)}
              title="Break triggers automatically every 10 questions solved (click to preview)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25"
            >
              <Heart className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
              {solvedCount % 10}/10 Break
            </button>
            <button
              type="button"
              onClick={() => setShowWaterModal(true)}
              title="Hydration reminder pops every 30 min (click to preview)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1.5 font-mono text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
            >
              <Droplets className="h-3.5 w-3.5 text-sky-400" />
              {String(Math.floor(waterSeconds / 60)).padStart(2, "0")}:
              {String(waterSeconds % 60).padStart(2, "0")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("test")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
            >
              <Award className="h-3.5 w-3.5" />
              Live Test
            </button>
            <a
              href="https://www.tcsion.com/OnlineAssessment/ScientificCalculator/Calculator.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/60 hover:text-white"
            >
              <Calculator className="h-3.5 w-3.5 text-amber-400" />
              TCS iON Calc
            </a>
            <a
              href="https://github.com/Pra0530/gate-cse-2027-predictor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              <GitBranch className="h-3.5 w-3.5" />
              GitHub Repo
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="sticky top-20 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                GATE CSE Subjects
              </span>
              <span className="text-[11px] text-slate-500">123 Qs each</span>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject("all");
                  setBatchRange(null);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  selectedSubject === "all"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-slate-800/80"
                }`}
              >
                <span>All 11 Subjects</span>
                <span className="rounded bg-slate-950/40 px-1.5 py-0.5 text-[10px]">
                  33 new
                </span>
              </button>

              {SUBJECTS.map((subj) => {
                const isActive = selectedSubject === subj.id;
                const gaps = gapCountBySubject[subj.id] || 0;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubject(subj.id);
                      setBatchRange(null);
                      if (activeTab === "schedule") setActiveTab("questions");
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                      isActive
                        ? "bg-indigo-600 font-semibold text-white"
                        : "text-slate-300 hover:bg-slate-800/80"
                    }`}
                  >
                    <span className="truncate pr-2">{subj.name}</span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {gaps > 0 && (
                        <span
                          title={`${gaps} unasked gap alert(s)`}
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            isActive
                              ? "bg-amber-400/20 text-amber-200"
                              : "bg-amber-500/15 text-amber-400"
                          }`}
                        >
                          {gaps} gap
                        </span>
                      )}
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          isActive
                            ? "bg-indigo-700 text-indigo-100"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {subj.weightageMarks}M
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <main className="space-y-5 lg:col-span-9">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "schedule", label: "43-Day Schedule", icon: Calendar },
                  { id: "test", label: "Live Example Test", icon: Award },
                  {
                    id: "questions",
                    label: `Questions Bank (${filteredQuestions.length})`,
                    icon: Sparkles,
                  },
                  { id: "topics", label: "Topics & Heatmaps", icon: Target },
                  { id: "resources", label: "GitHub & Mocks", icon: GitBranch },
                  { id: "architecture", label: "ML Pipeline", icon: Cpu },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    activeTab === id
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {activeTab === "topics" && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={onlyGaps}
                  onChange={(e) => setOnlyGaps(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-indigo-600"
                />
                Show Unasked Gaps Only
              </label>
            )}
          </div>

          {/* TAB: 43-DAY SCHEDULE */}
          {activeTab === "schedule" && (
            <div className="space-y-5">
              {/* Today's Highlight Card */}
              <div className="rounded-xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-900 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <Flame className="h-3 w-3" />
                      Today&apos;s Focus · Day {todaySchedule.day}/43 ({todaySchedule.label})
                    </div>
                    <h2 className="text-xl font-bold text-white">
                      {todaySchedule.subjectName}
                      {!todaySchedule.isMockDay && (
                        <span className="ml-2 font-mono text-sm font-semibold text-indigo-300">
                          Q{todaySchedule.questionStart}–Q{todaySchedule.questionEnd} ({todaySchedule.questionCount} Qs)
                        </span>
                      )}
                    </h2>
                    <p className="max-w-2xl text-sm text-slate-300">
                      {todaySchedule.focusNote}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openScheduleDay(todaySchedule)}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                    >
                      {todaySchedule.isMockDay
                        ? "Start Live Test"
                        : `Solve Q${todaySchedule.questionStart}–Q${todaySchedule.questionEnd}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("test")}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                    >
                      Take Live Example Test
                    </button>
                  </div>
                </div>

                {/* Overall Progress Bar */}
                <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                  <div className="mb-1.5 flex flex-wrap justify-between text-xs text-slate-300">
                    <span>
                      Progress: <strong>{completedDays.length} / 43 Days</strong> completed
                    </span>
                    <span>
                      <strong>{completedQuestionCount} / {TOTAL_SCHEDULE_QUESTIONS}</strong> questions mastered
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                      style={{ width: `${(completedDays.length / 43) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Phase Filter */}
              <div className="flex flex-wrap items-center gap-2">
                {(["ALL", "Phase 1", "Phase 2", "Phase 3", "Phase 4"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPhaseFilter(p)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      phaseFilter === p
                        ? "bg-slate-100 text-slate-950"
                        : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {p === "ALL" ? "All 43 Days (1,353 Qs)" : p}
                  </button>
                ))}
              </div>

              {/* Schedule Grid */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {visibleScheduleDays.map((d) => {
                  const isDone = completedDays.includes(d.day);
                  const isToday = d.day === todaySchedule.day;
                  return (
                    <div
                      key={d.day}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                        isDone
                          ? "border-emerald-500/40 bg-emerald-950/20"
                          : isToday
                          ? "border-indigo-500/60 bg-slate-900"
                          : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                      }`}
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleDayDone(d.day)}
                              aria-label={`Mark Day ${d.day} done`}
                              className="h-4 w-4 cursor-pointer rounded border-slate-600 bg-slate-950 text-emerald-500"
                            />
                            <span className="font-mono text-xs font-bold text-indigo-300">
                              Day {d.day} · {d.label}
                            </span>
                            {isToday && (
                              <span className="rounded bg-indigo-500/25 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200">
                                TODAY
                              </span>
                            )}
                          </div>
                          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                            {d.isMockDay
                              ? "Mock / Rev"
                              : `Q${d.questionStart}–Q${d.questionEnd}`}
                          </span>
                        </div>

                        <h3
                          className={`text-sm font-bold ${
                            isDone ? "text-emerald-200 line-through" : "text-white"
                          }`}
                        >
                          {d.subjectName}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {d.focusNote}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px]">
                        <span className="text-slate-500">{d.phase.split(":")[0]}</span>
                        <button
                          type="button"
                          onClick={() => openScheduleDay(d)}
                          className="font-semibold text-indigo-400 hover:text-indigo-300 hover:underline"
                        >
                          {d.isMockDay ? "Open Live Test →" : `Open ${d.questionCount} Qs →`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: LIVE EXAMPLE TEST */}
          {activeTab === "test" && <LiveMockTest />}

          {/* TAB: QUESTIONS BANK */}
          {activeTab === "questions" && (
            <div className="space-y-4">
              {currentSubjectInfo && (
                <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        {currentSubjectInfo.name}
                      </h2>
                      <p className="text-xs text-slate-300">
                        {currentSubjectInfo.keyFocusNotes}
                      </p>
                    </div>
                    <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      {combinedQuestions.length} Questions Loaded
                    </span>
                  </div>
                </div>
              )}

              {batchRange && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-4 py-2.5 text-xs text-indigo-200">
                  <span>
                    Showing{" "}
                    <strong>
                      {batchRange.day ? `Day ${batchRange.day} Batch: ` : ""}
                      Q{batchRange.start}–Q{batchRange.end}
                    </strong>{" "}
                    ({filteredQuestions.length} questions)
                  </span>
                  <button
                    type="button"
                    onClick={() => setBatchRange(null)}
                    className="rounded border border-indigo-400/50 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-950"
                  >
                    Show All {combinedQuestions.length} Qs
                  </button>
                </div>
              )}

              {currentRepeatedModels.length > 0 && !batchRange && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300">
                    <Repeat className="h-3.5 w-3.5" />
                    Most Repeated Models in {currentSubjectInfo?.shortName} (1995–2026)
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {currentRepeatedModels.slice(0, 6).map((m) => (
                      <button
                        key={m.topic}
                        type="button"
                        onClick={() => setSearchQuery(m.topic.split("(")[0].trim())}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-left text-xs transition hover:border-indigo-500/50"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="truncate font-semibold text-slate-200">
                            {m.topic}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {m.totalAppearances} PYQs · {m.yearsAppeared} yrs
                          </div>
                        </div>
                        <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                          {m.predictedProb2027}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search topic or keyword..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="ALL">All Categories</option>
                  <option value="2027 Predicted Synthesis">2027 Predicted Synthesis</option>
                  <option value="Most Repeated Model">Most Repeated Model</option>
                  <option value="High-Yield PYQ Twin">High-Yield PYQ Twin</option>
                  <option value="Classic PYQ Model">Classic PYQ Model</option>
                </select>

                <div className="flex items-center gap-1">
                  {(["ALL", "MCQ", "MSQ", "NAT"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                        typeFilter === t
                          ? "bg-slate-100 text-slate-950"
                          : "bg-slate-950 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {bankLoading ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                  Loading 120+ repeated & predicted questions...
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                  No questions match the current filter.
                </div>
              ) : (
                <>
                  {filteredQuestions.slice(0, visibleLimit).map(({ q, indexNum }) => (
                    <QuestionCard
                      key={q.id}
                      q={q}
                      indexNum={indexNum}
                      onSolved={handleQuestionSolved}
                    />
                  ))}
                  {visibleLimit < filteredQuestions.length && (
                    <div className="pt-2 text-center">
                      <button
                        type="button"
                        onClick={() => setVisibleLimit((v) => v + 25)}
                        className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-5 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/25"
                      >
                        Load More Questions ({filteredQuestions.length - visibleLimit} remaining)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB: TOPICS & HEATMAPS */}
          {activeTab === "topics" && (
            <div className="space-y-3">
              {filteredTopics.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                  No topics match the current filter.
                </div>
              ) : (
                filteredTopics.map((topic) => <TopicRow key={topic.id} topic={topic} />)
              )}
            </div>
          )}

          {/* TAB: RESOURCES */}
          {activeTab === "resources" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {GITHUB_RESOURCES.map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-indigo-500/50"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                        {res.category}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-500 group-hover:text-indigo-400" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-100 group-hover:text-indigo-300">
                      {res.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {res.description}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {res.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          )}

          {/* TAB: ML PIPELINE */}
          {activeTab === "architecture" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-sky-300">
                  <Layers className="h-4 w-4" />
                  Stage 1: PYQ-to-Resource Alignment
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Chunks notes from <code>Priyanshuu-2109/GATE-CSE-notes</code> and{" "}
                  <code>GATEOverflow/GO-PDFs</code>, embeds with{" "}
                  <strong>BAAI/bge-m3</strong>, indexes in{" "}
                  <strong>FAISS IndexFlatIP</strong>, and reranks with{" "}
                  <strong>BAAI/bge-reranker-v2-m3</strong> + BERTopic.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-300">
                  <Target className="h-4 w-4" />
                  Stage 2 & 4: 1995–2026 Calibrated Backtest
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Trained on 3,243 real GATE CSE PYQs (1995–2025) and tested on unseen
                  2026: <strong>ROC-AUC 0.862</strong>, <strong>PR-AUC 0.923</strong>,{" "}
                  <strong>Precision@15 100%</strong>, <strong>Precision@30 96.7%</strong>.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-purple-300">
                  <Sparkles className="h-4 w-4" />
                  Stage 3: Qwen2.5 + Solver/Verifier Loop
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Feeds top-ranked resource chunks + historical PYQ twins into{" "}
                  <strong>Qwen/Qwen2.5-7B-Instruct</strong> (or Qwen2.5-32B / Colab QLoRA),
                  then runs an independent <strong>Solver & Verifier</strong> pass.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-amber-300">
                  <Cpu className="h-4 w-4" />
                  Daily Email Automation
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Configured via <code>.github/workflows/daily_schedule_email.yml</code> (8:00 AM
                  IST) and Antigravity Scheduled Automation to send Neha her daily batch &amp;
                  live test links automatically.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Cute Study Companion Overlays */}
      <DoraemonReactionToast
        reaction={reaction}
        onClose={() => setReaction(null)}
      />
      <ShinchanBreakModal
        open={showBreakModal}
        solvedCount={solvedCount}
        onClose={() => setShowBreakModal(false)}
      />
      <WaterReminderModal
        open={showWaterModal}
        onDrankWater={resetWaterTimer}
        onClose={() => setShowWaterModal(false)}
      />
    </div>
  );
}
