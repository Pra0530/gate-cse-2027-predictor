"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  BrainCircuit,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  Flame,
  GitBranch,
  Layers,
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

type ActiveTab = "topics" | "questions" | "resources" | "architecture";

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

function QuestionCard({ q }: { q: PredictedQuestion }) {
  const [selectedMcq, setSelectedMcq] = useState<string>("");
  const [selectedMsq, setSelectedMsq] = useState<string[]>([]);
  const [natInput, setNatInput] = useState<string>("");
  const [checked, setChecked] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  const optionLetters = ["A", "B", "C", "D"];

  const isCorrect = useMemo(() => {
    if (!checked) return false;
    if (q.type === "MCQ") {
      return selectedMcq === String(q.correctAnswer);
    }
    if (q.type === "MSQ") {
      const expected = Array.isArray(q.correctAnswer)
        ? [...q.correctAnswer].sort()
        : [String(q.correctAnswer)];
      const actual = [...selectedMsq].sort();
      return (
        expected.length === actual.length &&
        expected.every((val, idx) => val === actual[idx])
      );
    }
    // NAT comparison (exact or within 0.01 numeric tolerance)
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
          <span className="text-xs font-medium text-indigo-300">{q.topicName}</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300 border border-emerald-500/20">
          <Sparkles className="h-3 w-3" />
          {q.confidence}% Confidence
        </span>
      </div>

      <p className="mb-4 whitespace-pre-line text-sm leading-relaxed text-slate-100">
        {q.question}
      </p>

      {q.options && (q.type === "MCQ" || q.type === "MSQ") && (
        <div className="mb-4 space-y-2">
          {q.options.map((opt, idx) => {
            const letter = optionLetters[idx] || String(idx + 1);
            const isSelected =
              q.type === "MCQ"
                ? selectedMcq === letter
                : selectedMsq.includes(letter);

            const expectedArr = Array.isArray(q.correctAnswer)
              ? q.correctAnswer
              : [String(q.correctAnswer)];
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
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-600 text-xs font-mono font-semibold">
                  {letter}
                </span>
                <span>{opt}</span>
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
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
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
            <span>
              <strong className="text-slate-200">Basis:</strong> {q.pyqPatternBasis}
            </span>
          </div>
          <p className="whitespace-pre-line">{q.explanation}</p>
          <p className="mt-2 text-[11px] text-emerald-400/90">
            Verified by: {q.verifiedBy}
          </p>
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
                LightGBM Prob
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

          {/* 10-year appearance timeline */}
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
                  className={`flex h-6 w-6 items-center justify-center rounded text-[11px] font-mono ${heatCellClass(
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

export default function GatePredictorApp() {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | "all">("algo");
  const [activeTab, setActiveTab] = useState<ActiveTab>("topics");
  const [onlyGaps, setOnlyGaps] = useState<boolean>(false);
  const [typeFilter, setTypeFilter] = useState<QuestionType | "ALL">("ALL");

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

  const filteredQuestions = useMemo(() => {
    return PREDICTED_QUESTIONS.filter((q) => {
      if (selectedSubject !== "all" && q.subjectId !== selectedSubject) return false;
      if (typeFilter !== "ALL" && q.type !== typeFilter) return false;
      return true;
    });
  }, [selectedSubject, typeFilter]);

  const gapCountBySubject = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of TOPIC_PREDICTIONS) {
      if (t.gapAlert) {
        map[t.subjectId] = (map[t.subjectId] || 0) + 1;
      }
    }
    return map;
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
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
                BGE-M3 + CoxPH/LightGBM + Qwen2.5 Solver-Verifier · 10-Year PYQ Alignment
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.tcsion.com/OnlineAssessment/ScientificCalculator/Calculator.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/60 hover:text-white"
            >
              <Calculator className="h-3.5 w-3.5 text-amber-400" />
              TCS iON Calculator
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
        {/* Left Sidebar: Subjects */}
        <aside className="lg:col-span-3">
          <div className="sticky top-20 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                GATE CSE Subjects
              </span>
              <span className="text-[11px] text-slate-500">100 Marks</span>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedSubject("all")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  selectedSubject === "all"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-slate-800/80"
                }`}
              >
                <span>All 11 Subjects</span>
                <span className="rounded bg-slate-950/40 px-1.5 py-0.5 text-[10px]">
                  {TOPIC_PREDICTIONS.length} topics
                </span>
              </button>

              {SUBJECTS.map((subj) => {
                const isActive = selectedSubject === subj.id;
                const gaps = gapCountBySubject[subj.id] || 0;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setSelectedSubject(subj.id)}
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
                          isActive ? "bg-indigo-700 text-indigo-100" : "bg-slate-800 text-slate-400"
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

        {/* Main Content */}
        <main className="space-y-5 lg:col-span-9">
          {/* Subject Banner */}
          {currentSubjectInfo ? (
            <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
                      ~{currentSubjectInfo.weightageMarks} Marks
                    </span>
                    <span className="text-xs text-slate-400">
                      {currentSubjectInfo.questionCountRange}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white">
                    {currentSubjectInfo.name}
                  </h2>
                  <p className="max-w-3xl text-sm text-slate-300">
                    {currentSubjectInfo.keyFocusNotes}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  <strong>2027 High-Yield Alert:</strong>{" "}
                  {currentSubjectInfo.highYieldAlert}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-5">
              <h2 className="text-xl font-bold text-white">
                All GATE CSE 2027 Predictions Overview
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Showing {TOPIC_PREDICTIONS.length} tracked concepts and{" "}
                {PREDICTED_QUESTIONS.length} verified MCQ/MSQ/NAT questions across all 11
                subjects. Select any subject on the left to focus your 6-week sprint.
              </p>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "topics", label: "Predicted Topics & Heatmaps", icon: Target },
                  { id: "questions", label: "Predicted Questions", icon: Sparkles },
                  { id: "resources", label: "GitHub & Mock Resources", icon: GitBranch },
                  { id: "architecture", label: "4-Stage ML Pipeline", icon: Cpu },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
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

            {activeTab === "questions" && (
              <div className="flex items-center gap-1.5">
                {(["ALL", "MCQ", "MSQ", "NAT"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      typeFilter === t
                        ? "bg-slate-100 text-slate-950"
                        : "bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tab 1: Topics */}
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

          {/* Tab 2: Questions */}
          {activeTab === "questions" && (
            <div className="space-y-4">
              {filteredQuestions.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                  No predicted questions match the current filter.
                </div>
              ) : (
                filteredQuestions.map((q) => <QuestionCard key={q.id} q={q} />)
              )}
            </div>
          )}

          {/* Tab 3: Resources */}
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

          {/* Tab 4: 4-Stage ML Architecture */}
          {activeTab === "architecture" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-sky-300">
                    <Layers className="h-4 w-4" />
                    Stage 1: PYQ-to-Resource Alignment
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Chunks notes from <code>Priyanshuu-2109/GATE-CSE-notes</code> and{" "}
                    <code>GATEOverflow/GO-PDFs</code>, embeds with{" "}
                    <strong>BAAI/bge-m3</strong> (8192-token context), indexes in{" "}
                    <strong>FAISS IndexFlatIP</strong>, and reranks with{" "}
                    <strong>BAAI/bge-reranker-v2-m3</strong> + BERTopic to build the
                    10-year appearance matrix and flag unasked gaps.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <Target className="h-4 w-4" />
                    Stage 2: CoxPH + LightGBM Recurrence
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Engineers recency, 3/5/10-year frequency, periodicity, resource
                    density, and MCQ→MSQ/NAT format drift. Fits{" "}
                    <strong>lifelines CoxPH / Weibull AFT</strong> survival hazard scores
                    and stacks them into <strong>LightGBM</strong> for Year-11 (2027)
                    probabilities.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-purple-300">
                    <Sparkles className="h-4 w-4" />
                    Stage 3: Qwen2.5 + Solver/Verifier Loop
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Feeds top-ranked resource chunks + 3–5 historical PYQ twins into{" "}
                    <strong>Qwen/Qwen2.5-7B-Instruct</strong> (or Qwen2.5-32B via HF/API
                    & Colab QLoRA), then runs an independent{" "}
                    <strong>Solver & Verifier</strong> pass so NAT/MSQ keys are verified
                    before publishing.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-amber-300">
                    <Cpu className="h-4 w-4" />
                    Run in Cloud (Colab GPU)
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    To avoid 8 GB local RAM limits, open{" "}
                    <code>ml_pipeline/GATE_2027_Colab_Pipeline.ipynb</code> in Google Colab
                    (T4/A100), run <code>python ml_pipeline/run_pipeline.py --mode full</code>,
                    and export updated predictions directly to JSON.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
