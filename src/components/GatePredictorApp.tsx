"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Droplets,
  ExternalLink,
  Eye,
  Flame,
  GitBranch,
  Heart,
  Layers,
  Lightbulb,
  PlayCircle,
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
  DAILY_3HR_ROUTINE,
  SCHEDULE_DAYS,
  SUBJECT_CORE_COUNTS,
  ScheduleDay,
  TOTAL_SCHEDULE_QUESTIONS,
} from "../data/scheduleData";
import {
  SUBJECT_PRIMARY_VIDEO,
  YOUTUBE_RESOURCES,
  YouTubeType,
} from "../data/youtubeResources";
import { YOUTUBE_MASTER_QUESTIONS } from "../data/youtubeQuestions";
import LiveMockTest from "./LiveMockTest";
import { cleanQuestionText } from "../utils/formatQuestion";
import { getConceptHint } from "../utils/conceptHints";
import { formatNatAnswer, isNatAnswerCorrect } from "../utils/gradeAnswer";
import {
  DORAEMON_STICKERS,
  DoraemonReaction,
  DoraemonReactionToast,
  ScreenBreak90sModal,
  ShinchanBreakModal,
  WaterReminderModal,
  createDoraemonReaction,
} from "./StudyCompanions";
import NobitaDoraemonTrack from "./NobitaDoraemonTrack";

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

const SUBJECT_DOT_COLOR: Record<string, string> = {
  aptitude: "bg-pink-400",
  math: "bg-violet-400",
  pds: "bg-sky-400",
  algo: "bg-emerald-400",
  os: "bg-amber-400",
  cn: "bg-cyan-400",
  coa: "bg-orange-400",
  dbms: "bg-rose-400",
  toc: "bg-indigo-400",
  digital: "bg-teal-400",
  cd: "bg-fuchsia-400",
};

function formatBadgeColor(type: QuestionType) {
  switch (type) {
    case "MCQ":
      return "bg-sky-100 text-sky-700 border-sky-200";
    case "MSQ":
      return "bg-violet-100 text-violet-700 border-violet-200";
    case "NAT":
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}

function heatCellClass(val: number) {
  if (val >= 2) return "bg-emerald-400 text-white font-extrabold shadow-sm";
  if (val === 1) return "bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold";
  return "bg-slate-100 text-slate-400 border border-slate-200";
}

function QuestionCard({
  q,
  indexNum,
  alreadySolved = false,
  onSolved,
}: {
  q: BankQuestion;
  indexNum?: number;
  alreadySolved?: boolean;
  onSolved: (isCorrect: boolean, topicName: string, questionId: string) => void;
}) {
  const [selectedMcq, setSelectedMcq] = useState<string>("");
  const [selectedMsq, setSelectedMsq] = useState<string[]>([]);
  const [natInput, setNatInput] = useState<string>("");
  const [checked, setChecked] = useState<boolean>(false);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  const conceptHint = useMemo(
    () => getConceptHint(q.topicName, q.subjectId),
    [q.topicName, q.subjectId]
  );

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
    return isNatAnswerCorrect(natInput, String(q.correctAnswer));
  }, [checked, natInput, q.correctAnswer, q.type, selectedMcq, selectedMsq]);

  const formattedCorrectAnswer = Array.isArray(q.correctAnswer)
    ? q.correctAnswer.join(", ")
    : q.type === "NAT"
      ? formatNatAnswer(q.correctAnswer)
      : q.correctAnswer;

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
    setShowResult(false);
    setShowHint(false);
    setShowExplanation(false);
  };

  return (
    <div className="cute-card cute-card-hover rounded-3xl p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {indexNum !== undefined && (
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
              Q{indexNum}
            </span>
          )}
          {alreadySolved && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" /> Solved
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${formatBadgeColor(
              q.type
            )}`}
          >
            {q.type}
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {q.marks} {q.marks === 1 ? "Mark" : "Marks"}
          </span>
          {q.year && (
            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-700">
              GATE {q.year}
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              q.category === "2027 Predicted Synthesis"
                ? "border-pink-200 bg-pink-100 text-pink-700"
                : q.category === "YouTube Master Q"
                ? "border-rose-300 bg-rose-100 text-rose-800"
                : q.category === "Most Repeated Model"
                ? "border-orange-200 bg-orange-100 text-orange-700"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {q.category}
          </span>
          <span className="text-xs font-bold text-sky-700">{q.topicName}</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
          <Sparkles className="h-3 w-3 text-amber-500" />
          {q.confidence}% Match
        </span>
      </div>

      <p className="mb-4 whitespace-pre-line text-sm font-semibold leading-relaxed text-slate-800">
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

            let borderClass =
              "border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/40";
            if (checked) {
              if (isOptionCorrect) {
                borderClass = "border-emerald-400 bg-emerald-50 text-emerald-900";
              } else if (isSelected && !isOptionCorrect) {
                borderClass = "border-rose-400 bg-rose-50 text-rose-900";
              }
            } else if (isSelected) {
              borderClass = "border-sky-400 bg-sky-100 text-sky-900 shadow-sm";
            }

            return (
              <button
                key={letter}
                type="button"
                disabled={checked}
                onClick={() =>
                  q.type === "MCQ" ? setSelectedMcq(letter) : toggleMsq(letter)
                }
                className={`flex w-full items-start gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm font-semibold transition ${borderClass}`}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-white font-mono text-xs font-extrabold text-sky-700">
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
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            Enter Numerical Answer (NAT):
          </label>
          <input
            type="text"
            disabled={checked}
            value={natInput}
            onChange={(e) => setNatInput(e.target.value)}
            placeholder="e.g., 42 or 3.14"
            className="w-full max-w-xs rounded-2xl border-2 border-sky-200 bg-white px-4 py-2 font-mono text-sm font-bold text-slate-800 placeholder-slate-400 focus:border-sky-400 focus:outline-none"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/80 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {!checked ? (
            <button
              type="button"
              onClick={() => {
                setChecked(true);
                setShowResult(true);
                setShowHint(true);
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
                  ok = isNatAnswerCorrect(natInput, String(q.correctAnswer));
                }
                onSolved(ok, q.topicName, q.id);
              }}
              className="rounded-2xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-1.5 text-xs font-extrabold text-white shadow-sm shadow-sky-200 transition hover:brightness-105"
            >
              Submit Answer
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowResult((r) => !r)}
                className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                  showResult
                    ? "border-emerald-400 bg-emerald-100 text-emerald-800"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {showResult ? "Hide Result" : "View Result"}
              </button>
              <button
                type="button"
                onClick={reset}
                className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Try Again
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
              showHint
                ? "border-amber-400 bg-amber-100 text-amber-900"
                : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            {showHint ? "Hide Concept Hint" : "Concept Hint"}
          </button>

          {checked && (
            <button
              type="button"
              onClick={() => setShowExplanation((s) => !s)}
              className="inline-flex items-center gap-1 rounded-2xl border-2 border-sky-100 bg-sky-50/70 px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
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
          )}
        </div>

        {checked && (
          <div className="flex items-center gap-1.5 text-xs font-extrabold">
            {isCorrect ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Yay, Correct!
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-rose-700">
                <XCircle className="h-4 w-4" /> Answer: {formattedCorrectAnswer}
              </span>
            )}
          </div>
        )}
      </div>

      {/* View Result Summary Panel (shown after submit) */}
      {checked && showResult && (
        <div
          className={`mt-3 rounded-2xl border-2 p-3.5 text-xs ${
            isCorrect
              ? "border-emerald-200 bg-emerald-50/90 text-emerald-900"
              : "border-rose-200 bg-rose-50/90 text-rose-900"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={isCorrect ? DORAEMON_STICKERS.party : DORAEMON_STICKERS.clap}
                alt="Doraemon mini sticker"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-bold">
                  {isCorrect
                    ? `Result: Correct (+${q.marks} ${q.marks === 1 ? "Mark" : "Marks"})`
                    : `Result: Incorrect (${
                        q.type === "MCQ" ? `−${(q.marks / 3).toFixed(2)}` : "0"
                      } Marks)`}
                </span>
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-bold text-slate-700">
                  Topic: {q.topicName}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-4 text-[11px] font-bold">
                <span>
                  Your Answer:{" "}
                  {q.type === "MCQ"
                    ? selectedMcq || "Not selected"
                    : q.type === "MSQ"
                    ? selectedMsq.length
                      ? selectedMsq.join(", ")
                      : "Not selected"
                    : natInput.trim() || "Empty"}
                </span>
                <span className="text-emerald-800">
                  Correct Answer: {formattedCorrectAnswer}
                </span>
                <span>Confidence Match: {q.confidence}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Concept Hint Card */}
      {showHint && (
        <div className="mt-3 rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-3.5 text-xs leading-relaxed text-amber-950">
          <div className="mb-1 flex items-center gap-1.5 font-extrabold text-amber-800">
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            Concept Hint ({q.topicName})
          </div>
          <p className="font-semibold">{conceptHint}</p>
        </div>
      )}

      {checked && showExplanation && (
        <div className="mt-4 rounded-2xl border-2 border-sky-100 bg-sky-50/70 p-4 text-xs font-medium leading-relaxed text-slate-700">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/70 pb-2 text-[11px]">
            <span>
              <strong className="text-slate-900">Answer:</strong>{" "}
              {formattedCorrectAnswer}
            </span>
            {q.sourceUrl && (
              <a
                href={q.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
              >
                GateOverflow / Source <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <p className="whitespace-pre-line">{cleanQuestionText(q.explanation)}</p>
          {q.verifiedBy && (
            <p className="mt-2 text-[11px] font-bold text-emerald-700">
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
    <div className="cute-card cute-card-hover rounded-3xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold text-slate-800">
              {topic.name}
            </h3>
            {topic.gapAlert && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
                <AlertTriangle className="h-3 w-3" />
                Unasked Gap ({topic.recencyYears}y)
              </span>
            )}
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${formatBadgeColor(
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
                className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600"
              >
                {sub}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-sky-500" />
              {topic.sourceRef}
            </span>
            <a
              href={topic.pyqLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-sky-600 hover:underline"
            >
              Practice PYQs <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Calibrated Prob
              </div>
              <div className="font-display text-xl font-bold text-emerald-600">
                {topic.lgbmProbability}%
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Cox Hazard
              </div>
              <div className="font-display text-xl font-bold text-sky-600">
                {topic.coxHazardScore.toFixed(2)}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>2017</span>
              <span>10-Year Matrix ({topic.frequency10y}x)</span>
              <span>2026</span>
            </div>
            <div className="grid grid-cols-10 gap-1">
              {topic.appearanceHistory.map((cnt, i) => (
                <div
                  key={`${topic.id}-${YEARS_AXIS[i]}`}
                  title={`${YEARS_AXIS[i]}: ${cnt} appearance(s)`}
                  className={`flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[11px] ${heatCellClass(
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
  const [ytFilter, setYtFilter] = useState<YouTubeType | "ALL">("ALL");

  const [solvedCount, setSolvedCount] = useState<number>(0);
  const [solvedQuestionIds, setSolvedQuestionIds] = useState<string[]>([]);
  const [syncStatus, setSyncStatus] = useState<
    "checking" | "synced" | "saving" | "local" | "error"
  >("checking");
  const cloudEnabledRef = useRef<boolean>(false);
  const completedDaysRef = useRef<number[]>([]);
  const solvedCountRef = useRef<number>(0);
  const solvedIdsRef = useRef<string[]>([]);
  const [reaction, setReaction] = useState<DoraemonReaction | null>(null);
  const [showBreakModal, setShowBreakModal] = useState<boolean>(false);
  const [waterSeconds, setWaterSeconds] = useState<number>(30 * 60);
  const [showWaterModal, setShowWaterModal] = useState<boolean>(false);
  const [screenSeconds, setScreenSeconds] = useState<number>(25 * 60);
  const [showScreenBreak, setShowScreenBreak] = useState<boolean>(false);

  // 25-minute on-screen eye-rest timer (pops 90s break with Doraemon & Shinchan)
  useEffect(() => {
    const id = setInterval(() => {
      setScreenSeconds((s) => {
        if (s <= 1) {
          setShowScreenBreak(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const resetScreenTimer = () => {
    setScreenSeconds(25 * 60);
    setShowScreenBreak(false);
  };

  const [subjectBank, setSubjectBank] = useState<BankQuestion[]>([]);
  const [bankLoading, setBankLoading] = useState<boolean>(false);
  const [repeatedModels, setRepeatedModels] = useState<Record<string, RepeatedModel[]>>({});
  const [todayIso, setTodayIso] = useState<string>("2026-12-26");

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

  const pushProgress = async (payload: {
    mode: "merge" | "replace";
    completedDays?: number[];
    solvedCount?: number;
    solvedQuestionIds?: string[];
  }) => {
    if (!cloudEnabledRef.current) return;
    setSyncStatus("saving");
    try {
      const res = await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setSyncStatus("error");
        return;
      }
      const data = await res.json();
      if (!data.configured) {
        cloudEnabledRef.current = false;
        setSyncStatus("local");
        return;
      }
      if (Array.isArray(data.completedDays)) {
        completedDaysRef.current = data.completedDays;
        setCompletedDays(data.completedDays);
        try {
          localStorage.setItem(
            "gate2027_completed_days",
            JSON.stringify(data.completedDays),
          );
        } catch {
          // ignore
        }
      }
      if (typeof data.solvedCount === "number") {
        solvedCountRef.current = data.solvedCount;
        setSolvedCount(data.solvedCount);
        try {
          localStorage.setItem(
            "gate2027_solved_count",
            String(data.solvedCount),
          );
        } catch {
          // ignore
        }
      }
      if (Array.isArray(data.solvedQuestionIds)) {
        solvedIdsRef.current = data.solvedQuestionIds;
        setSolvedQuestionIds(data.solvedQuestionIds);
        try {
          localStorage.setItem(
            "gate2027_solved_ids",
            JSON.stringify(data.solvedQuestionIds),
          );
        } catch {
          // ignore
        }
      }
      setSyncStatus("synced");
    } catch {
      setSyncStatus("error");
    }
  };

  const computeStreakFromDays = (daysList: number[], refIso: string) => {
    const dayDateByNum = new Map(SCHEDULE_DAYS.map((d) => [d.day, d.date]));
    const doneDates = new Set(
      daysList.map((n) => dayDateByNum.get(n)).filter((d): d is string => Boolean(d))
    );
    const shiftIso = (iso: string, deltaDays: number) => {
      const dt = new Date(`${iso}T00:00:00Z`);
      dt.setUTCDate(dt.getUTCDate() + deltaDays);
      return dt.toISOString().slice(0, 10);
    };

    let currentStreak = 0;
    let cursor = doneDates.has(refIso) ? refIso : shiftIso(refIso, -1);
    while (doneDates.has(cursor)) {
      currentStreak += 1;
      cursor = shiftIso(cursor, -1);
    }

    const sortedNums = Array.from(new Set(daysList)).sort((a, b) => a - b);
    let bestStreak = 0;
    let run = 0;
    let prev = -999;
    for (const num of sortedNums) {
      if (num === prev + 1) run += 1;
      else run = 1;
      if (run > bestStreak) bestStreak = run;
      prev = num;
    }

    return { currentStreak, bestStreak };
  };

  const handleQuestionSolved = (
    isCorrect: boolean,
    topicName: string,
    questionId: string
  ) => {
    const nextCount = solvedCountRef.current + 1;
    solvedCountRef.current = nextCount;
    setSolvedCount(nextCount);

    const nextIdsSet = new Set(solvedIdsRef.current);
    nextIdsSet.add(questionId);
    const nextIds = Array.from(nextIdsSet);
    solvedIdsRef.current = nextIds;
    setSolvedQuestionIds(nextIds);

    try {
      localStorage.setItem("gate2027_solved_count", String(nextCount));
      localStorage.setItem("gate2027_solved_ids", JSON.stringify(nextIds));
    } catch {
      // ignore
    }

    // Auto-tick any scheduled day whose entire question batch is now solved!
    const newlyCompleted: number[] = [];
    if (selectedSubject !== "all" && combinedQuestions.length > 0) {
      for (const d of SCHEDULE_DAYS) {
        if (d.isMockDay || d.subjectId !== selectedSubject) continue;
        if (completedDaysRef.current.includes(d.day)) continue;
        const slice = combinedQuestions.slice(d.questionStart - 1, d.questionEnd);
        if (slice.length === 0) continue;
        const containsCurrent = slice.some((item) => item.id === questionId);
        if (!containsCurrent) continue;
        if (slice.every((item) => nextIdsSet.has(item.id))) {
          newlyCompleted.push(d.day);
        }
      }
    }

    if (newlyCompleted.length > 0) {
      const mergedDays = Array.from(
        new Set([...completedDaysRef.current, ...newlyCompleted])
      ).sort((a, b) => a - b);
      completedDaysRef.current = mergedDays;
      setCompletedDays(mergedDays);
      try {
        localStorage.setItem(
          "gate2027_completed_days",
          JSON.stringify(mergedDays)
        );
      } catch {
        // ignore
      }
      const { currentStreak, bestStreak } = computeStreakFromDays(
        mergedDays,
        todayIso
      );
      const streakMsg =
        currentStreak > 0
          ? `${currentStreak}d fire streak 🔥`
          : `Best streak: ${bestStreak}d 🔥`;
      const baseReaction = createDoraemonReaction(true, topicName);
      setReaction({
        ...baseReaction,
        message: `Day ${newlyCompleted.join(", ")} complete! Auto-ticked ✅ · ${streakMsg} — Nobita ran closer to Doraemon!`,
      });
      void pushProgress({
        mode: "merge",
        completedDays: mergedDays,
        solvedCount: nextCount,
        solvedQuestionIds: nextIds,
      });
    } else {
      setReaction(createDoraemonReaction(isCorrect, topicName));
      void pushProgress({
        mode: "merge",
        solvedCount: nextCount,
        solvedQuestionIds: nextIds,
      });
    }

    if (nextCount % 10 === 0) {
      setTimeout(() => setShowBreakModal(true), 1800);
    }
  };

  const handleMockTestSubmitted = () => {
    const todayPlan = SCHEDULE_DAYS.find((d) => d.date === todayIso);
    const targetDay =
      todayPlan && todayPlan.isMockDay && !completedDaysRef.current.includes(todayPlan.day)
        ? todayPlan
        : null;
    if (!targetDay) return;

    const mergedDays = Array.from(
      new Set([...completedDaysRef.current, targetDay.day])
    ).sort((a, b) => a - b);
    completedDaysRef.current = mergedDays;
    setCompletedDays(mergedDays);
    try {
      localStorage.setItem("gate2027_completed_days", JSON.stringify(mergedDays));
    } catch {
      // ignore
    }
    const { currentStreak } = computeStreakFromDays(mergedDays, todayIso);
    const baseReaction = createDoraemonReaction(true, targetDay.subjectName);
    setReaction({
      ...baseReaction,
      message: `Mock Day ${targetDay.day} complete! Auto-ticked ✅ · ${currentStreak}d fire streak 🔥`,
    });
    void pushProgress({ mode: "merge", completedDays: mergedDays });
  };

  const resetWaterTimer = () => {
    setWaterSeconds(30 * 60);
    setShowWaterModal(false);
  };

  useEffect(() => {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
    setTodayIso(ist.toISOString().slice(0, 10));

    let localDays: number[] = [];
    let localSolved = 0;
    let localIds: string[] = [];
    try {
      const saved = localStorage.getItem("gate2027_completed_days");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          localDays = parsed.filter(
            (n): n is number =>
              typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 43,
          );
          completedDaysRef.current = localDays;
          setCompletedDays(localDays);
        }
      }
      const savedSolved = Number(localStorage.getItem("gate2027_solved_count") || 0);
      if (!Number.isNaN(savedSolved) && savedSolved > 0) {
        localSolved = Math.floor(savedSolved);
        solvedCountRef.current = localSolved;
        setSolvedCount(localSolved);
      }
      const savedIds = localStorage.getItem("gate2027_solved_ids");
      if (savedIds) {
        const parsedIds = JSON.parse(savedIds);
        if (Array.isArray(parsedIds)) {
          localIds = parsedIds.filter((s): s is string => typeof s === "string" && s.length > 0);
          solvedIdsRef.current = localIds;
          setSolvedQuestionIds(localIds);
        }
      }
    } catch {
      // ignore
    }

    let cancelled = false;
    fetch("/api/progress", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("sync_failed"))))
      .then((data) => {
        if (cancelled) return;
        if (!data || data.configured !== true) {
          cloudEnabledRef.current = false;
          setSyncStatus("local");
          return;
        }
        cloudEnabledRef.current = true;
        const remoteDays: number[] = Array.isArray(data.completedDays)
          ? data.completedDays
          : [];
        const remoteSolved: number =
          typeof data.solvedCount === "number" ? data.solvedCount : 0;
        const remoteIds: string[] = Array.isArray(data.solvedQuestionIds)
          ? data.solvedQuestionIds
          : [];

        // Cloud (Upstash Redis) is the authoritative source of truth on load
        // so server resets / unticks overwrite stale localStorage across devices.
        const nextDays = Array.from(new Set(remoteDays)).sort((a, b) => a - b);
        const nextSolved = Math.max(0, remoteSolved);
        const nextIds = Array.from(new Set(remoteIds));

        completedDaysRef.current = nextDays;
        solvedCountRef.current = nextSolved;
        solvedIdsRef.current = nextIds;
        setCompletedDays(nextDays);
        setSolvedCount(nextSolved);
        setSolvedQuestionIds(nextIds);

        try {
          localStorage.setItem(
            "gate2027_completed_days",
            JSON.stringify(nextDays),
          );
          localStorage.setItem("gate2027_solved_count", String(nextSolved));
          localStorage.setItem("gate2027_solved_ids", JSON.stringify(nextIds));
        } catch {
          // ignore
        }

        setSyncStatus("synced");
      })
      .catch(() => {
        if (!cancelled) {
          setSyncStatus("error");
        }
      });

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

    return () => {
      cancelled = true;
    };
  }, []);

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

    const ytMaster: BankQuestion[] = YOUTUBE_MASTER_QUESTIONS.filter(
      (q) => selectedSubject === "all" || q.subjectId === selectedSubject
    ).map((q) => ({
      id: q.id,
      subjectId: q.subjectId,
      topicName: q.topicName,
      type: q.type,
      marks: q.marks,
      confidence: q.confidence,
      category: "YouTube Master Q",
      question: q.question,
      options: q.options || null,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      sourceUrl: q.sourceUrl,
      verifiedBy: `${q.sourceCreator} (Programmatically Verified)`,
    }));

    return [...synthesized, ...subjectBank, ...ytMaster];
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

  const solvedIdSet = useMemo(() => new Set(solvedQuestionIds), [solvedQuestionIds]);

  const streakInfo = useMemo(
    () => computeStreakFromDays(completedDays, todayIso),
    [completedDays, todayIso]
  );

  const todayBatchProgress = useMemo(() => {
    const todayPlan = SCHEDULE_DAYS.find((d) => d.date === todayIso) || SCHEDULE_DAYS[0];
    if (todayPlan.isMockDay || todayPlan.subjectId !== selectedSubject) {
      return { solved: 0, total: todayPlan.questionCount };
    }
    const slice = combinedQuestions.slice(
      todayPlan.questionStart - 1,
      todayPlan.questionEnd
    );
    const solved = slice.filter((q) => solvedIdSet.has(q.id)).length;
    return { solved, total: slice.length || todayPlan.questionCount };
  }, [todayIso, selectedSubject, combinedQuestions, solvedIdSet]);

  const activeBatchSolved = useMemo(() => {
    if (!batchRange) return 0;
    return combinedQuestions
      .slice(batchRange.start - 1, batchRange.end)
      .filter((q) => solvedIdSet.has(q.id)).length;
  }, [batchRange, combinedQuestions, solvedIdSet]);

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
    return SCHEDULE_DAYS.find((d) => d.date === todayIso) || SCHEDULE_DAYS[0];
  }, [todayIso]);

  return (
    <div className="min-h-screen text-slate-800">
      {/* Frosted Cloud Header */}
      <header className="sticky top-0 z-30 border-b-2 border-white/80 bg-white/75 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="animate-float-slow h-11 w-11 overflow-hidden rounded-2xl border-2 border-white bg-amber-100 shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/shinchan-break.jpg"
                alt="Shinchan & Shiro mascot"
                className="h-full w-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setReaction(
                  createDoraemonReaction(true, "Daily Pep Talk")
                )
              }
              title="Click Doraemon for a quick pep talk!"
              className="animate-float-slow h-11 w-11 overflow-hidden rounded-2xl border-2 border-sky-200 bg-white shadow-md transition hover:scale-105"
              style={{ animationDelay: "0.5s" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={DORAEMON_STICKERS.sparkle}
                alt="Click Doraemon for motivation"
                className="h-full w-full object-cover"
              />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
                Neha&apos;s GATE 2027 Study Garden
              </h1>
              <p className="text-[11px] font-bold text-sky-600">
                Strict 3-Hr/Day Core Plan · {TOTAL_SCHEDULE_QUESTIONS} High-Yield Qs · Zero Low-Weightage Noise
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              title={`Current fire streak: ${streakInfo.currentStreak} day(s)${streakInfo.bestStreak > 0 ? ` · Best: ${streakInfo.bestStreak} day(s)` : ""}`}
              className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold shadow-sm ${
                streakInfo.currentStreak > 0
                  ? "border-orange-300 bg-gradient-to-r from-amber-100 via-orange-100 to-rose-100 text-orange-700"
                  : "border-orange-100 bg-orange-50/70 text-slate-500"
              }`}
            >
              <Flame
                className={`h-3.5 w-3.5 ${
                  streakInfo.currentStreak > 0
                    ? "animate-fire-flicker fill-orange-500 text-orange-600"
                    : "text-slate-400"
                }`}
              />
              {streakInfo.currentStreak}d Streak
            </div>
            <button
              type="button"
              onClick={() => setShowBreakModal(true)}
              title="Auto-opens every 10 questions solved (click to preview!)"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-pink-200 bg-pink-50 px-3 py-1.5 text-xs font-extrabold text-pink-700 shadow-sm transition hover:bg-pink-100"
            >
              <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-500" />
              {solvedCount % 10}/10 Break
            </button>
            <button
              type="button"
              onClick={() => setShowScreenBreak(true)}
              title="90s Doraemon & Shinchan eye-rest break every 25 min (click to preview!)"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-violet-200 bg-violet-50 px-3 py-1.5 font-mono text-xs font-extrabold text-violet-700 shadow-sm transition hover:bg-violet-100"
            >
              <Eye className="h-3.5 w-3.5 text-violet-500" />
              {String(Math.floor(screenSeconds / 60)).padStart(2, "0")}:
              {String(screenSeconds % 60).padStart(2, "0")}
            </button>
            <button
              type="button"
              onClick={() => setShowWaterModal(true)}
              title="Auto-reminds every 30 min (click to preview!)"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-sky-200 bg-sky-50 px-3 py-1.5 font-mono text-xs font-extrabold text-sky-700 shadow-sm transition hover:bg-sky-100"
            >
              <Droplets className="h-3.5 w-3.5 text-sky-500" />
              {String(Math.floor(waterSeconds / 60)).padStart(2, "0")}:
              {String(waterSeconds % 60).padStart(2, "0")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("test")}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm shadow-emerald-200 transition hover:brightness-105"
            >
              <Award className="h-3.5 w-3.5" />
              Live Test
            </button>
            <a
              href="https://www.tcsion.com/OnlineAssessment/ScientificCalculator/Calculator.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
            >
              <Calculator className="h-3.5 w-3.5" />
              Calc
            </a>
            <a
              href="https://github.com/Pra0530/gate-cse-2027-predictor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <GitBranch className="h-3.5 w-3.5" />
              GitHub
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Sidebar: Pastel Marshmallow Subjects */}
        <aside className="lg:col-span-3">
          <div className="cute-card sticky top-24 rounded-3xl p-3.5">
            <div className="mb-2.5 flex items-center justify-between px-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                11 Subjects
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                {TOTAL_SCHEDULE_QUESTIONS} core Qs
              </span>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject("all");
                  setBatchRange(null);
                }}
                className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-xs font-bold transition ${
                  selectedSubject === "all"
                    ? "bg-gradient-to-r from-sky-400 to-blue-400 text-white shadow-md shadow-sky-200"
                    : "text-slate-700 hover:bg-sky-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-300" />
                  All 11 Subjects
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    selectedSubject === "all"
                      ? "bg-white/25 text-white"
                      : "bg-pink-100 text-pink-700"
                  }`}
                >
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
                    className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-xs font-bold transition ${
                      isActive
                        ? "bg-gradient-to-r from-sky-400 to-blue-400 text-white shadow-md shadow-sky-200"
                        : "text-slate-700 hover:bg-sky-50"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2 pr-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          isActive ? "bg-white" : SUBJECT_DOT_COLOR[subj.id] || "bg-sky-400"
                        }`}
                      />
                      <span className="truncate">{subj.name}</span>
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      {gaps > 0 && (
                        <span
                          title={`${gaps} unasked gap alert(s)`}
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                            isActive
                              ? "bg-amber-300 text-amber-950"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {gaps}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? "bg-white/25 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {SUBJECT_CORE_COUNTS[subj.id]}Q · {subj.weightageMarks}M
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="space-y-5 lg:col-span-9">
          {/* Cute Rounded Pill Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "schedule", label: "43-Day Schedule", icon: Calendar },
                  { id: "test", label: "Live Test", icon: Award },
                  {
                    id: "questions",
                    label: `Questions (${filteredQuestions.length})`,
                    icon: Sparkles,
                  },
                  { id: "topics", label: "Heatmaps", icon: Target },
                  { id: "resources", label: "YT & Repos", icon: PlayCircle },
                  { id: "architecture", label: "ML Model", icon: Cpu },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                    activeTab === id
                      ? "border-sky-400 bg-gradient-to-r from-sky-400 to-blue-400 text-white shadow-md shadow-sky-200"
                      : "border-white bg-white/85 text-slate-600 shadow-sm hover:border-sky-200 hover:text-sky-700"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {activeTab === "topics" && (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                <input
                  type="checkbox"
                  checked={onlyGaps}
                  onChange={(e) => setOnlyGaps(e.target.checked)}
                  className="h-4 w-4 rounded border-amber-300 text-amber-500"
                />
                Unasked Gaps Only
              </label>
            )}
          </div>

          {/* TAB: 43-DAY SCHEDULE */}
          {activeTab === "schedule" && (
            <div className="space-y-5">
              {/* Cute Sunny Hero Card */}
              <div className="cute-card overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#e0f2fe] via-[#fffdf7] to-[#fef9c3] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-5">
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-3xl border-4 border-white shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/shinchan-break.jpg"
                        alt="Shinchan & Shiro cozy nap"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-100 px-3 py-0.5 text-[11px] font-extrabold text-pink-700">
                        <Flame className="h-3 w-3 text-pink-500" />
                        Today · Day {todaySchedule.day}/43 ({todaySchedule.label})
                      </div>
                      <h2 className="font-display text-2xl font-bold text-slate-800 sm:text-3xl">
                        {todaySchedule.subjectName}
                        {!todaySchedule.isMockDay && (
                          <span className="ml-2 rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-xs font-extrabold text-sky-700">
                            Q{todaySchedule.questionStart}–Q{todaySchedule.questionEnd}
                          </span>
                        )}
                      </h2>
                      <p className="max-w-xl text-xs font-semibold text-slate-600 sm:text-sm">
                        {todaySchedule.focusNote}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openScheduleDay(todaySchedule)}
                      className="rounded-2xl bg-gradient-to-r from-sky-400 to-blue-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-sky-200 transition hover:brightness-105"
                    >
                      {todaySchedule.isMockDay
                        ? "Start Live Test"
                        : `Solve Q${todaySchedule.questionStart}–Q${todaySchedule.questionEnd} →`}
                    </button>
                    {!todaySchedule.isMockDay && todaySchedule.subjectId !== "all" && (
                      <a
                        href={SUBJECT_PRIMARY_VIDEO[todaySchedule.subjectId].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100"
                      >
                        <PlayCircle className="h-3.5 w-3.5 text-rose-500" />
                        {SUBJECT_PRIMARY_VIDEO[todaySchedule.subjectId].label}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowScreenBreak(true)}
                      className="rounded-2xl border-2 border-violet-200 bg-violet-50 px-3.5 py-2.5 text-xs font-extrabold text-violet-700 transition hover:bg-violet-100"
                    >
                      90s Break Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBreakModal(true)}
                      className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      10-Q Break
                    </button>
                  </div>
                </div>

                {/* Animated Nobita -> Doraemon Progress Track + Fire Streak */}
                <NobitaDoraemonTrack
                  completedDaysCount={completedDays.length}
                  totalDays={43}
                  completedQuestionCount={completedQuestionCount}
                  totalQuestions={TOTAL_SCHEDULE_QUESTIONS}
                  streakCount={streakInfo.currentStreak}
                  bestStreak={streakInfo.bestStreak}
                  todaySolved={todayBatchProgress.solved}
                  todayTotal={todayBatchProgress.total}
                  syncStatus={syncStatus}
                />
              </div>

              {/* Daily 3-Hour Routine Guide */}
              <div className="cute-card rounded-3xl p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                      ≤ 3 Hours / Day
                    </span>
                    <h3 className="font-display text-base font-bold text-slate-800">
                      Neha&apos;s Daily 3-Hour Routine Guide (Zero Burnout)
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    Low-weightage noise removed · 100% real MSQ/NAT + core MCQs
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {DAILY_3HR_ROUTINE.map((blk) => (
                    <div
                      key={blk.slot}
                      className="rounded-2xl border border-sky-100 bg-white/90 p-3 text-xs shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-extrabold text-sky-600">
                          {blk.slot}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          {blk.duration}
                        </span>
                      </div>
                      <div className="mt-1 font-bold text-slate-800">{blk.title}</div>
                      <p className="mt-0.5 text-[11px] font-semibold leading-snug text-slate-500">
                        {blk.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phase Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {(["ALL", "Phase 1", "Phase 2", "Phase 3", "Phase 4"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPhaseFilter(p)}
                    className={`rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition ${
                      phaseFilter === p
                        ? "border-pink-300 bg-pink-100 text-pink-800 shadow-sm"
                        : "border-white bg-white/80 text-slate-600 hover:bg-white"
                    }`}
                  >
                    {p === "ALL" ? `All 43 Days (${TOTAL_SCHEDULE_QUESTIONS} Core Qs)` : p}
                  </button>
                ))}
              </div>

              {/* Cute Schedule Grid */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {visibleScheduleDays.map((d) => {
                  const isDone = completedDays.includes(d.day);
                  const isToday = d.day === todaySchedule.day;
                  return (
                    <div
                      key={d.day}
                      className={`cute-card-hover flex flex-col justify-between rounded-3xl border-2 p-4 shadow-sm ${
                        isDone
                          ? "border-emerald-300 bg-emerald-50/90"
                          : isToday
                          ? "border-amber-300 bg-gradient-to-br from-amber-50 via-white to-sky-50 shadow-md"
                          : "border-white bg-white/85"
                      }`}
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              title={
                                isDone
                                  ? `Day ${d.day} completed!`
                                  : d.isMockDay
                                    ? "Auto-ticks automatically when you submit the Live Test"
                                    : `Auto-ticks automatically after solving all ${d.questionCount} questions`
                              }
                              aria-label={
                                isDone
                                  ? `Day ${d.day} completed`
                                  : `Day ${d.day} locked until solved`
                              }
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 ${
                                isDone
                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                  : "border-slate-300 bg-slate-50"
                              }`}
                            >
                              {isDone && <CheckCircle2 className="h-3 w-3" />}
                            </span>
                            <span className="font-mono text-xs font-extrabold text-sky-700">
                              Day {d.day} · {d.label}
                            </span>
                            {isToday && (
                              <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                                TODAY
                              </span>
                            )}
                          </div>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                            {d.isMockDay
                              ? "Mock / Rev"
                              : `Q${d.questionStart}–Q${d.questionEnd}`}
                          </span>
                        </div>

                        <h3
                          className={`font-display text-base font-bold ${
                            isDone ? "text-emerald-700 line-through" : "text-slate-800"
                          }`}
                        >
                          {d.subjectName}
                        </h3>
                        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">
                          {d.focusNote}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-500">
                          <span>{d.phase.split(":")[0]}</span>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                            {d.estimatedTime}
                          </span>
                        </span>
                        <div className="flex items-center gap-2.5">
                          {!d.isMockDay && d.subjectId !== "all" && (
                            <a
                              href={SUBJECT_PRIMARY_VIDEO[d.subjectId].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-rose-600 hover:text-rose-700 hover:underline"
                            >
                              <PlayCircle className="h-3 w-3" /> YT
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openScheduleDay(d)}
                            className="font-extrabold text-sky-600 hover:text-sky-700 hover:underline"
                          >
                            {d.isMockDay ? "Open Live Test →" : `Open ${d.questionCount} Qs →`}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: LIVE EXAMPLE TEST */}
          {activeTab === "test" && (
            <LiveMockTest onTestSubmitted={handleMockTestSubmitted} />
          )}

          {/* TAB: QUESTIONS BANK */}
          {activeTab === "questions" && (
            <div className="space-y-4">
              {currentSubjectInfo && (
                <div className="cute-card rounded-3xl bg-gradient-to-r from-[#e0f2fe] via-white to-[#fce7f3] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-800">
                        {currentSubjectInfo.name}
                      </h2>
                      <p className="text-xs font-semibold text-slate-600">
                        {currentSubjectInfo.keyFocusNotes}
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">
                      {combinedQuestions.length} Questions Loaded
                    </span>
                  </div>
                </div>
              )}

              {batchRange && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-800">
                  <span className="flex flex-wrap items-center gap-2">
                    <span>
                      Showing{" "}
                      <strong>
                        {batchRange.day ? `Day ${batchRange.day} Batch: ` : ""}
                        Q{batchRange.start}–Q{batchRange.end}
                      </strong>{" "}
                      ({filteredQuestions.length} questions)
                    </span>
                    {batchRange.day && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          completedDays.includes(batchRange.day)
                            ? "bg-emerald-200 text-emerald-800"
                            : "bg-white text-sky-700 border border-sky-200"
                        }`}
                      >
                        {completedDays.includes(batchRange.day) ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Day {batchRange.day} Auto-Ticked!
                          </>
                        ) : (
                          `${activeBatchSolved}/${batchRange.end - batchRange.start + 1} solved`
                        )}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBatchRange(null)}
                    className="rounded-full border border-sky-300 bg-white px-3 py-1 text-[11px] font-bold text-sky-700 hover:bg-sky-100"
                  >
                    Show All {combinedQuestions.length} Qs
                  </button>
                </div>
              )}

              {currentRepeatedModels.length > 0 && !batchRange && (
                <div className="cute-card rounded-3xl p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-500">
                    <Repeat className="h-3.5 w-3.5" />
                    Most Repeated Models in {currentSubjectInfo?.shortName} (1995–2026)
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {currentRepeatedModels.slice(0, 6).map((m) => (
                      <button
                        key={m.topic}
                        type="button"
                        onClick={() => setSearchQuery(m.topic.split("(")[0].trim())}
                        className="flex items-center justify-between rounded-2xl border-2 border-slate-100 bg-white px-3 py-2 text-left text-xs transition hover:border-pink-200 hover:bg-pink-50/40"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="truncate font-bold text-slate-700">
                            {m.topic}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-400">
                            {m.totalAppearances} PYQs · {m.yearsAppeared} yrs
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-extrabold text-emerald-700">
                          {m.predictedProb2027}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="cute-card flex flex-wrap items-center gap-2 rounded-2xl p-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search topic or keyword..."
                    className="w-full rounded-full border-2 border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCategoryFilter(val);
                    if (val === "YouTube Master Q") setBatchRange(null);
                  }}
                  className="rounded-full border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 focus:border-sky-400 focus:outline-none"
                >
                  <option value="ALL">All Categories</option>
                  <option value="YouTube Master Q">YouTube Master Q (33 Verified)</option>
                  <option value="2027 Predicted Synthesis">2027 Predicted Synthesis</option>
                  <option value="Most Repeated Model">Most Repeated Model</option>
                  <option value="High-Yield PYQ Twin">High-Yield PYQ Twin</option>
                  <option value="Classic PYQ Model">Classic PYQ Model</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setBatchRange(null);
                    setCategoryFilter((c) =>
                      c === "YouTube Master Q" ? "ALL" : "YouTube Master Q"
                    );
                  }}
                  className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition ${
                    categoryFilter === "YouTube Master Q"
                      ? "border-rose-400 bg-rose-500 text-white shadow-sm"
                      : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  }`}
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  YT Master Qs
                </button>

                <div className="flex items-center gap-1">
                  {(["ALL", "MCQ", "MSQ", "NAT"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                        typeFilter === t
                          ? "bg-slate-800 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {bankLoading ? (
                <div className="cute-card rounded-3xl p-8 text-center text-sm font-bold text-sky-600">
                  Loading 120+ cozy questions...
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="cute-card flex flex-col items-center gap-3 rounded-3xl p-8 text-center">
                  <div className="h-24 w-24 overflow-hidden rounded-2xl border-2 border-sky-200 bg-white shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={DORAEMON_STICKERS.balloon}
                      alt="Doraemon friendly balloon sticker"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="text-sm font-bold text-slate-600">
                    No questions match the current filter — try resetting, Neha!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter("ALL");
                      setCategoryFilter("ALL");
                      setSearchQuery("");
                      setBatchRange(null);
                    }}
                    className="rounded-full bg-gradient-to-r from-sky-400 to-blue-400 px-4 py-1.5 text-xs font-extrabold text-white shadow-sm hover:brightness-105"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  {filteredQuestions.slice(0, visibleLimit).map(({ q, indexNum }) => (
                    <QuestionCard
                      key={q.id}
                      q={q}
                      indexNum={indexNum}
                      alreadySolved={solvedIdSet.has(q.id)}
                      onSolved={handleQuestionSolved}
                    />
                  ))}
                  {visibleLimit < filteredQuestions.length && (
                    <div className="pt-2 text-center">
                      <button
                        type="button"
                        onClick={() => setVisibleLimit((v) => v + 25)}
                        className="rounded-full border-2 border-sky-300 bg-sky-100 px-6 py-2.5 text-xs font-extrabold text-sky-800 shadow-sm transition hover:bg-sky-200"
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
                <div className="cute-card rounded-3xl p-8 text-center text-sm font-bold text-slate-500">
                  No topics match the current filter.
                </div>
              ) : (
                filteredTopics.map((topic) => <TopicRow key={topic.id} topic={topic} />)
              )}
            </div>
          )}

          {/* TAB: YOUTUBE & RESOURCES */}
          {activeTab === "resources" && (
            <div className="space-y-6">
              {/* Verified YouTube Section */}
              <div className="cute-card rounded-3xl p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-800">
                      <PlayCircle className="h-5 w-5 text-rose-500" />
                      Verified YouTube Guides &amp; PYQ Marathons
                    </h2>
                    <p className="text-xs font-semibold text-slate-500">
                      {currentSubjectInfo
                        ? `Showing verified videos for ${currentSubjectInfo.name} + full GATE marathons`
                        : `Showing all ${YOUTUBE_RESOURCES.length} oEmbed-verified GATE CSE playlists, one-shots & PYQ marathons`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["ALL", "One-Shot Revision", "PYQ Session", "Concept Playlist"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setYtFilter(t)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          ytFilter === t
                            ? "bg-rose-500 text-white shadow-sm"
                            : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                        }`}
                      >
                        {t === "ALL" ? "All Types" : t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {YOUTUBE_RESOURCES.filter((yt) => {
                    if (
                      selectedSubject !== "all" &&
                      yt.subjectId !== selectedSubject &&
                      yt.subjectId !== "marathons"
                    ) {
                      return false;
                    }
                    if (ytFilter !== "ALL" && yt.type !== ytFilter) return false;
                    return true;
                  }).map((yt) => (
                    <a
                      key={yt.id}
                      href={yt.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cute-card-hover group flex flex-col justify-between rounded-2xl border-2 border-rose-100 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                              yt.type === "One-Shot Revision"
                                ? "bg-rose-100 text-rose-700"
                                : yt.type === "PYQ Session"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-sky-100 text-sky-700"
                            }`}
                          >
                            {yt.type}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-rose-500" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 group-hover:text-rose-600">
                          {yt.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] font-bold text-slate-500">
                          {yt.creator}
                        </p>
                      </div>
                      <p className="mt-2 text-xs font-semibold leading-snug text-slate-600">
                        {yt.covers}
                      </p>
                    </a>
                  ))}
                </div>
              </div>

              {/* GitHub & Mock Platforms */}
              <div>
                <h3 className="font-display mb-3 px-1 text-base font-bold text-slate-700">
                  GitHub Repositories, Notes &amp; Mock Platforms
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {GITHUB_RESOURCES.map((res) => (
                    <a
                      key={res.id}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cute-card cute-card-hover group flex flex-col justify-between rounded-3xl p-5"
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-700">
                            {res.category}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600" />
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-800 group-hover:text-sky-700">
                          {res.name}
                        </h3>
                        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">
                          {res.description}
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {res.highlights.map((h) => (
                          <span
                            key={h}
                            className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: ML PIPELINE */}
          {activeTab === "architecture" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="cute-card rounded-3xl p-5">
                <div className="mb-2 flex items-center gap-2 font-display text-base font-bold text-sky-700">
                  <Layers className="h-4 w-4" />
                  Stage 1: PYQ-to-Resource Alignment
                </div>
                <p className="text-xs font-semibold leading-relaxed text-slate-600">
                  Chunks notes from <code>Priyanshuu-2109/GATE-CSE-notes</code> and{" "}
                  <code>GATEOverflow/GO-PDFs</code>, embeds with{" "}
                  <strong>BAAI/bge-m3</strong>, indexes in{" "}
                  <strong>FAISS IndexFlatIP</strong>, and reranks with{" "}
                  <strong>BAAI/bge-reranker-v2-m3</strong> + BERTopic.
                </p>
              </div>
              <div className="cute-card rounded-3xl p-5">
                <div className="mb-2 flex items-center gap-2 font-display text-base font-bold text-emerald-700">
                  <Target className="h-4 w-4" />
                  Stage 2 & 4: 1995–2026 Backtest
                </div>
                <p className="text-xs font-semibold leading-relaxed text-slate-600">
                  Trained on 3,243 real GATE CSE PYQs (1995–2025) and tested on unseen
                  2026: <strong>ROC-AUC 0.862</strong>, <strong>PR-AUC 0.923</strong>,{" "}
                  <strong>Precision@15 100%</strong>, <strong>Precision@30 96.7%</strong>.
                </p>
              </div>
              <div className="cute-card rounded-3xl p-5">
                <div className="mb-2 flex items-center gap-2 font-display text-base font-bold text-pink-700">
                  <Sparkles className="h-4 w-4" />
                  Stage 3: Qwen2.5 + Solver/Verifier
                </div>
                <p className="text-xs font-semibold leading-relaxed text-slate-600">
                  Feeds top-ranked resource chunks + historical PYQ twins into{" "}
                  <strong>Qwen/Qwen2.5-7B-Instruct</strong> (or Qwen2.5-32B / Colab QLoRA),
                  then runs an independent <strong>Solver & Verifier</strong> pass.
                </p>
              </div>
              <div className="cute-card rounded-3xl p-5">
                <div className="mb-2 flex items-center gap-2 font-display text-base font-bold text-amber-700">
                  <Cpu className="h-4 w-4" />
                  Daily Email Automation
                </div>
                <p className="text-xs font-semibold leading-relaxed text-slate-600">
                  Configured via <code>.github/workflows/daily_schedule_email.yml</code> (8:00 AM
                  IST) to send Neha her daily question batch &amp; live test links automatically.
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
      <ScreenBreak90sModal
        open={showScreenBreak}
        onComplete={resetScreenTimer}
        onClose={() => setShowScreenBreak(false)}
      />
    </div>
  );
}
