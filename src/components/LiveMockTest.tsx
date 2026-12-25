"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Play,
  RotateCcw,
  Shuffle,
  XCircle,
  Calculator,
} from "lucide-react";
import { PREDICTED_QUESTIONS, QuestionType, SUBJECTS, SubjectId } from "../data/gateData";
import { cleanQuestionText } from "../utils/formatQuestion";

export interface TestQuestion {
  id: string;
  subjectId: SubjectId;
  topicName: string;
  type: QuestionType;
  marks: 1 | 2;
  question: string;
  options?: string[] | null;
  correctAnswer: string | string[];
  explanation: string;
  sourceLabel: string;
}

function buildCuratedLiveTest(): TestQuestion[] {
  // Balanced 15-question live example test spanning all 11 subjects (MCQ + MSQ + NAT)
  const picks: TestQuestion[] = [];
  const usedIds = new Set<string>();

  // First take 1 question per subject (11 Qs)
  for (const subj of SUBJECTS) {
    const match = PREDICTED_QUESTIONS.find((q) => q.subjectId === subj.id);
    if (match && !usedIds.has(match.id)) {
      usedIds.add(match.id);
      picks.push({
        id: match.id,
        subjectId: match.subjectId,
        topicName: match.topicName,
        type: match.type,
        marks: match.marks,
        question: match.question,
        options: match.options || null,
        correctAnswer: match.correctAnswer,
        explanation: match.explanation,
        sourceLabel: `2027 Predicted • ${match.pyqPatternBasis}`,
      });
    }
  }

  // Add 4 more high-weightage Qs (algo, os, cn, math) to reach 15 Qs
  for (const subjId of ["algo", "os", "cn", "math"] as SubjectId[]) {
    const match = PREDICTED_QUESTIONS.find(
      (q) => q.subjectId === subjId && !usedIds.has(q.id)
    );
    if (match) {
      usedIds.add(match.id);
      picks.push({
        id: match.id,
        subjectId: match.subjectId,
        topicName: match.topicName,
        type: match.type,
        marks: match.marks,
        question: match.question,
        options: match.options || null,
        correctAnswer: match.correctAnswer,
        explanation: match.explanation,
        sourceLabel: `2027 Predicted • ${match.pyqPatternBasis}`,
      });
    }
  }

  return picks;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];
const DEFAULT_DURATION_SEC = 35 * 60; // 35 minutes for 15 GATE-style questions

function formatTime(sec: number): string {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function evaluateAnswer(
  q: TestQuestion,
  userAns: string | string[] | undefined
): "correct" | "wrong" | "skipped" {
  if (userAns === undefined) return "skipped";
  if (Array.isArray(userAns) && userAns.length === 0) return "skipped";
  if (typeof userAns === "string" && userAns.trim() === "") return "skipped";

  if (q.type === "MCQ") {
    return String(userAns).toUpperCase() === String(q.correctAnswer).toUpperCase()
      ? "correct"
      : "wrong";
  }
  if (q.type === "MSQ") {
    const expected = (
      Array.isArray(q.correctAnswer) ? q.correctAnswer : [String(q.correctAnswer)]
    )
      .map((x) => x.toUpperCase())
      .sort();
    const actual = (Array.isArray(userAns) ? userAns : [String(userAns)])
      .map((x) => x.toUpperCase())
      .sort();
    return expected.length === actual.length &&
      expected.every((v, i) => v === actual[i])
      ? "correct"
      : "wrong";
  }
  // NAT tolerance
  const cleanIn = String(userAns).trim();
  const cleanExp = String(q.correctAnswer).trim();
  if (cleanIn === cleanExp) return "correct";
  const nIn = Number(cleanIn);
  const nExp = Number(cleanExp);
  if (!Number.isNaN(nIn) && !Number.isNaN(nExp)) {
    return Math.abs(nIn - nExp) <= 0.02 ? "correct" : "wrong";
  }
  return "wrong";
}

export default function LiveMockTest() {
  const [phase, setPhase] = useState<"intro" | "running" | "submitted">("intro");
  const [testTitle, setTestTitle] = useState<string>(
    "GATE CSE 2027 Live Example Mock (15 Questions)"
  );
  const [questions, setQuestions] = useState<TestQuestion[]>(() =>
    buildCuratedLiveTest()
  );
  const [loadingRandom, setLoadingRandom] = useState<boolean>(false);

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [responses, setResponses] = useState<Record<string, string | string[]>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_DURATION_SEC);

  // Countdown timer
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase("submitted");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Mark current question visited
  useEffect(() => {
    if (phase !== "running") return;
    const q = questions[currentIdx];
    if (q) {
      setVisited((v) => (v[q.id] ? v : { ...v, [q.id]: true }));
    }
  }, [phase, currentIdx, questions]);

  const startTest = () => {
    setResponses({});
    setMarked({});
    setVisited(questions[0] ? { [questions[0].id]: true } : {});
    setCurrentIdx(0);
    setTimeLeft(DEFAULT_DURATION_SEC);
    setPhase("running");
  };

  const generateRandomFromBank = async () => {
    setLoadingRandom(true);
    try {
      const picked: TestQuestion[] = [];
      const subjIds: SubjectId[] = [
        "algo",
        "os",
        "cn",
        "dbms",
        "math",
        "coa",
        "toc",
        "pds",
        "digital",
        "cd",
        "aptitude",
      ];
      const fetched = await Promise.all(
        subjIds.map((s) =>
          fetch(`/data/questions/${s}.json`)
            .then((r) => (r.ok ? r.json() : []))
            .catch(() => [])
        )
      );
      fetched.forEach((arr, idx) => {
        if (Array.isArray(arr) && arr.length > 0) {
          const take = idx < 4 ? 2 : 1; // 2 from top 4 core subjects + 1 each = 15 Qs
          const pool = [...arr.slice(0, 60)].sort(() => Math.random() - 0.5);
          for (const q of pool.slice(0, take)) {
            picked.push({
              id: q.id,
              subjectId: q.subjectId,
              topicName: q.topicName,
              type: q.type,
              marks: q.marks,
              question: q.question,
              options: q.options || null,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              sourceLabel: `GATE ${q.year || "PYQ"} • ${q.category}`,
            });
          }
        }
      });
      if (picked.length >= 10) {
        setQuestions(picked);
        setTestTitle(
          `Randomized High-Yield Mock (${picked.length} Questions from 1,320 PYQ Bank)`
        );
      }
    } finally {
      setLoadingRandom(false);
    }
  };

  const scoreSummary = useMemo(() => {
    let score = 0;
    let maxScore = 0;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let negativeLost = 0;
    const bySubject: Record<
      string,
      { name: string; correct: number; total: number }
    > = {};

    for (const q of questions) {
      maxScore += q.marks;
      const subjName =
        SUBJECTS.find((s) => s.id === q.subjectId)?.shortName || q.subjectId;
      if (!bySubject[q.subjectId]) {
        bySubject[q.subjectId] = { name: subjName, correct: 0, total: 0 };
      }
      bySubject[q.subjectId].total += 1;

      const status = evaluateAnswer(q, responses[q.id]);
      if (status === "correct") {
        correct += 1;
        score += q.marks;
        bySubject[q.subjectId].correct += 1;
      } else if (status === "wrong") {
        wrong += 1;
        if (q.type === "MCQ") {
          const penalty = q.marks === 1 ? 1 / 3 : 2 / 3;
          score -= penalty;
          negativeLost += penalty;
        }
      } else {
        skipped += 1;
      }
    }

    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? (correct / attempted) * 100 : 0;
    return {
      score,
      maxScore,
      correct,
      wrong,
      skipped,
      negativeLost,
      accuracy,
      bySubject: Object.values(bySubject),
    };
  }, [questions, responses]);

  const currentQ = questions[currentIdx];

  const paletteColor = (q: TestQuestion, idx: number) => {
    const ans = responses[q.id];
    const hasAns =
      ans !== undefined &&
      ((Array.isArray(ans) && ans.length > 0) ||
        (typeof ans === "string" && ans.trim() !== ""));
    const isMarked = !!marked[q.id];
    const isVis = !!visited[q.id];
    const ring = idx === currentIdx ? "ring-2 ring-indigo-400" : "";

    if (isMarked && hasAns)
      return `bg-purple-600 text-white border-purple-400 ${ring}`;
    if (isMarked) return `bg-purple-500/30 text-purple-200 border-purple-500 ${ring}`;
    if (hasAns) return `bg-emerald-600 text-white border-emerald-400 ${ring}`;
    if (isVis) return `bg-rose-600/80 text-white border-rose-400 ${ring}`;
    return `bg-slate-800 text-slate-300 border-slate-700 ${ring}`;
  };

  if (phase === "intro") {
    const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/50 p-6">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Award className="h-3.5 w-3.5" />
            Live CBT Example Test · Real GATE Marking Scheme
          </div>
          <h2 className="text-2xl font-bold text-white">{testTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Experience the exact GATE exam flow with a live countdown timer, color-coded
            TCS iON-style question palette, MCQ/MSQ/NAT mixed questions across all 11
            subjects, and real negative marking (`-1/3` for 1M MCQ, `-2/3` for 2M MCQ,
            `0` for MSQ/NAT).
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-[11px] text-slate-400">Questions</div>
              <div className="text-xl font-bold text-white">{questions.length}</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-[11px] text-slate-400">Total Marks</div>
              <div className="text-xl font-bold text-emerald-400">{totalMarks}</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-[11px] text-slate-400">Duration</div>
              <div className="text-xl font-bold text-sky-400">35 min</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-[11px] text-slate-400">Format</div>
              <div className="text-xl font-bold text-amber-300">MCQ/MSQ/NAT</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startTest}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <Play className="h-4 w-4" />
              Start Live Test Now
            </button>
            <button
              type="button"
              disabled={loadingRandom}
              onClick={generateRandomFromBank}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-indigo-500/60"
            >
              <Shuffle className="h-4 w-4 text-sky-400" />
              {loadingRandom
                ? "Building Random Mock..."
                : "Generate Random Test (from 1,320 PYQs)"}
            </button>
            <a
              href="https://www.tcsion.com/OnlineAssessment/ScientificCalculator/Calculator.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-amber-300 transition hover:border-amber-500/60"
            >
              <Calculator className="h-4 w-4" />
              Open TCS iON Calc
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "submitted") {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Test Score Report</h2>
              <p className="text-xs text-slate-400">{testTitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setPhase("intro")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake / New Test
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="text-[11px] text-slate-400">Net Score</div>
              <div className="text-2xl font-bold text-emerald-400">
                {scoreSummary.score.toFixed(2)} / {scoreSummary.maxScore}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="text-[11px] text-slate-400">Accuracy</div>
              <div className="text-2xl font-bold text-sky-400">
                {scoreSummary.accuracy.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="text-[11px] text-slate-400">Correct</div>
              <div className="text-2xl font-bold text-emerald-300">
                {scoreSummary.correct}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="text-[11px] text-slate-400">Wrong</div>
              <div className="text-2xl font-bold text-rose-400">
                {scoreSummary.wrong}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="text-[11px] text-slate-400">Neg. Penalty</div>
              <div className="text-2xl font-bold text-amber-400">
                -{scoreSummary.negativeLost.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Subject Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {scoreSummary.bySubject.map((s) => (
                <div
                  key={s.name}
                  className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                >
                  <div className="flex justify-between font-medium text-slate-200">
                    <span>{s.name}</span>
                    <span>
                      {s.correct}/{s.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${(s.correct / s.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Full Answer Review */}
        <div className="space-y-3">
          {questions.map((q, idx) => {
            const st = evaluateAnswer(q, responses[q.id]);
            const ua = responses[q.id];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-200">
                    Q{idx + 1}. {q.topicName} ({q.type} · {q.marks}M)
                  </span>
                  {st === "correct" ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct (+{q.marks})
                    </span>
                  ) : st === "wrong" ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                      <XCircle className="h-3.5 w-3.5" /> Wrong (
                      {q.type === "MCQ" ? `-${(q.marks / 3).toFixed(2)}` : "0"})
                    </span>
                  ) : (
                    <span className="text-slate-400">Skipped (0)</span>
                  )}
                </div>
                <p className="mb-2 whitespace-pre-line text-sm text-slate-100">
                  {cleanQuestionText(q.question)}
                </p>
                <div className="mb-2 flex flex-wrap gap-4 text-[11px]">
                  <span className="text-slate-400">
                    Your Answer:{" "}
                    <strong className="text-slate-200">
                      {ua === undefined || (Array.isArray(ua) && ua.length === 0)
                        ? "—"
                        : Array.isArray(ua)
                        ? ua.join(", ")
                        : ua}
                    </strong>
                  </span>
                  <span className="text-emerald-400">
                    Correct:{" "}
                    <strong>
                      {Array.isArray(q.correctAnswer)
                        ? q.correctAnswer.join(", ")
                        : q.correctAnswer}
                    </strong>
                  </span>
                </div>
                <p className="rounded border border-slate-800 bg-slate-950 p-3 whitespace-pre-line text-slate-300">
                  {cleanQuestionText(q.explanation)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Running Test UI
  const userAns = responses[currentQ.id];
  const toggleMsq = (letter: string) => {
    const arr = Array.isArray(userAns) ? userAns : [];
    const next = arr.includes(letter)
      ? arr.filter((x) => x !== letter)
      : [...arr, letter];
    setResponses((prev) => ({ ...prev, [currentQ.id]: next }));
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Main Question Panel */}
      <div className="space-y-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <div className="text-xs font-semibold text-slate-200">
            Question {currentIdx + 1} of {questions.length} ·{" "}
            <span className="text-indigo-300">{currentQ.topicName}</span>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-sm font-bold ${
              timeLeft < 300
                ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                : "border-sky-500/40 bg-sky-500/10 text-sky-300"
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatTime(timeLeft)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded bg-indigo-500/20 px-2 py-0.5 font-semibold text-indigo-300">
              {currentQ.type}
            </span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-200">
              +{currentQ.marks}M{" "}
              {currentQ.type === "MCQ"
                ? `/ -${(currentQ.marks / 3).toFixed(2)}M`
                : "/ No Negative"}
            </span>
            <span className="text-slate-400">{currentQ.sourceLabel}</span>
          </div>

          <p className="mb-5 whitespace-pre-line text-sm leading-relaxed text-slate-100">
            {cleanQuestionText(currentQ.question)}
          </p>

          {currentQ.options &&
            (currentQ.type === "MCQ" || currentQ.type === "MSQ") && (
              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const letter = OPTION_LETTERS[idx] || String(idx + 1);
                  const isSel =
                    currentQ.type === "MCQ"
                      ? userAns === letter
                      : Array.isArray(userAns) && userAns.includes(letter);
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() =>
                        currentQ.type === "MCQ"
                          ? setResponses((p) => ({ ...p, [currentQ.id]: letter }))
                          : toggleMsq(letter)
                      }
                      className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                        isSel
                          ? "border-indigo-500 bg-indigo-500/20 text-white"
                          : "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-600 font-mono text-xs font-bold">
                        {letter}
                      </span>
                      <span>{cleanQuestionText(opt)}</span>
                    </button>
                  );
                })}
              </div>
            )}

          {currentQ.type === "NAT" && (
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">
                Numerical Answer (use mouse/virtual calculator for exam practice):
              </label>
              <input
                type="text"
                value={typeof userAns === "string" ? userAns : ""}
                onChange={(e) =>
                  setResponses((p) => ({ ...p, [currentQ.id]: e.target.value }))
                }
                placeholder="Type numerical answer..."
                className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setMarked((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
              >
                <Flag className="h-3.5 w-3.5" />
                {marked[currentQ.id] ? "Unmark Review" : "Mark for Review"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setResponses((p) => {
                    const copy = { ...p };
                    delete copy[currentQ.id];
                    return copy;
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Clear Response
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
              >
                Save & Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TCS iON Question Palette */}
      <aside className="lg:col-span-4">
        <div className="sticky top-20 rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Question Palette
          </div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(i)}
                className={`flex h-9 items-center justify-center rounded-md border font-mono text-xs font-bold transition ${paletteColor(
                  q,
                  i
                )}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-600" /> Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-rose-600/80" /> Not Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-purple-600" /> Marked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-slate-800 border border-slate-700" />{" "}
              Not Visited
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPhase("submitted")}
            className="mt-5 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
          >
            Submit Test
          </button>
        </div>
      </aside>
    </div>
  );
}
