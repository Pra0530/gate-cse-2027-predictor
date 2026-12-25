"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Lightbulb,
  Play,
  RotateCcw,
  Shuffle,
  XCircle,
  Calculator,
} from "lucide-react";
import { PREDICTED_QUESTIONS, QuestionType, SUBJECTS, SubjectId } from "../data/gateData";
import { cleanQuestionText } from "../utils/formatQuestion";
import { getConceptHint } from "../utils/conceptHints";
import { formatNatAnswer, isNatAnswerCorrect } from "../utils/gradeAnswer";
import { DORAEMON_STICKERS } from "./StudyCompanions";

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
  const picks: TestQuestion[] = [];
  const usedIds = new Set<string>();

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
const DEFAULT_DURATION_SEC = 35 * 60;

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
  return isNatAnswerCorrect(
    Array.isArray(userAns) ? userAns.join(",") : userAns,
    Array.isArray(q.correctAnswer)
      ? q.correctAnswer.join(",")
      : q.correctAnswer,
  )
    ? "correct"
    : "wrong";
}

export default function LiveMockTest({
  onTestSubmitted,
}: {
  onTestSubmitted?: () => void;
} = {}) {
  const [phase, setPhase] = useState<"intro" | "running" | "submitted">("intro");
  const notifiedRef = React.useRef<boolean>(false);
  const [testTitle, setTestTitle] = useState<string>(
    "GATE CSE 2027 Cozy Mock Test (15 Questions)"
  );
  const [questions, setQuestions] = useState<TestQuestion[]>(() =>
    buildCuratedLiveTest()
  );
  const [loadingRandom, setLoadingRandom] = useState<boolean>(false);

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [responses, setResponses] = useState<Record<string, string | string[]>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({});
  const [resultOpen, setResultOpen] = useState<Record<string, boolean>>({});
  const [solutionOpen, setSolutionOpen] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_DURATION_SEC);

  useEffect(() => {
    if (phase === "running") {
      notifiedRef.current = false;
      return;
    }
    if (phase === "submitted" && !notifiedRef.current) {
      notifiedRef.current = true;
      onTestSubmitted?.();
    }
  }, [phase, onTestSubmitted]);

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

  useEffect(() => {
    if (phase === "running") {
      notifiedRef.current = false;
      return;
    }
    if (phase === "submitted" && !notifiedRef.current) {
      notifiedRef.current = true;
      onTestSubmitted?.();
    }
  }, [phase, onTestSubmitted]);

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
          const take = idx < 4 ? 2 : 1;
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
          `Randomized High-Yield Mock (${picked.length} Qs from 1,320 PYQs)`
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
    const ring = idx === currentIdx ? "ring-2 ring-sky-500 ring-offset-2" : "";

    if (isMarked && hasAns)
      return `bg-violet-500 text-white border-violet-600 ${ring}`;
    if (isMarked)
      return `bg-violet-100 text-violet-700 border-violet-300 ${ring}`;
    if (hasAns) return `bg-emerald-400 text-white border-emerald-500 ${ring}`;
    if (isVis) return `bg-rose-400 text-white border-rose-500 ${ring}`;
    return `bg-white text-slate-600 border-slate-200 ${ring}`;
  };

  if (phase === "intro") {
    const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
    return (
      <div className="cute-card rounded-[2rem] bg-gradient-to-br from-white via-[#f0f9ff] to-[#fef9e7] p-6 sm:p-8">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-700">
          <Award className="h-3.5 w-3.5" />
          Live CBT Example Test · Real GATE Marking
        </div>
        <h2 className="font-display text-3xl font-bold text-slate-800">{testTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm font-semibold text-slate-600">
          Practice in a gentle, stress-free CBT room with a live countdown timer, cute
          color-coded question palette, MCQ/MSQ/NAT mixed questions, and real GATE
          negative marking (-1/3 for 1M MCQ, -2/3 for 2M MCQ, 0 for MSQ/NAT).
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border-2 border-sky-100 bg-white/90 p-3.5 shadow-sm">
            <div className="text-[11px] font-bold uppercase text-sky-500">Questions</div>
            <div className="font-display text-2xl font-bold text-slate-800">
              {questions.length}
            </div>
          </div>
          <div className="rounded-2xl border-2 border-emerald-100 bg-white/90 p-3.5 shadow-sm">
            <div className="text-[11px] font-bold uppercase text-emerald-600">
              Total Marks
            </div>
            <div className="font-display text-2xl font-bold text-emerald-600">
              {totalMarks}
            </div>
          </div>
          <div className="rounded-2xl border-2 border-amber-100 bg-white/90 p-3.5 shadow-sm">
            <div className="text-[11px] font-bold uppercase text-amber-600">Duration</div>
            <div className="font-display text-2xl font-bold text-amber-600">35 min</div>
          </div>
          <div className="rounded-2xl border-2 border-pink-100 bg-white/90 p-3.5 shadow-sm">
            <div className="text-[11px] font-bold uppercase text-pink-500">Format</div>
            <div className="font-display text-xl font-bold text-pink-600">
              MCQ/MSQ/NAT
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startTest}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-sky-200 transition hover:brightness-105"
          >
            <Play className="h-4 w-4" />
            Start Live Test Now
          </button>
          <button
            type="button"
            disabled={loadingRandom}
            onClick={generateRandomFromBank}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
          >
            <Shuffle className="h-4 w-4" />
            {loadingRandom ? "Mixing Questions..." : "Random Test (from 1,320 PYQs)"}
          </button>
          <a
            href="https://www.tcsion.com/OnlineAssessment/ScientificCalculator/Calculator.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800 transition hover:bg-amber-100"
          >
            <Calculator className="h-4 w-4" />
            TCS iON Calc
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  if (phase === "submitted") {
    return (
      <div className="space-y-5">
        <div className="cute-card rounded-[2rem] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    scoreSummary.accuracy >= 60
                      ? DORAEMON_STICKERS.congrats
                      : DORAEMON_STICKERS.clap
                  }
                  alt="Doraemon score reaction sticker"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-800">
                  {scoreSummary.accuracy >= 60
                    ? "Woohoo! Great Job, Neha!"
                    : "Keep Going, Neha! Doraemon Believes in You!"}
                </h2>
                <p className="text-xs font-semibold text-slate-500">{testTitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhase("intro")}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-105"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake / New Test
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3">
              <div className="text-[11px] font-bold text-emerald-700">Net Score</div>
              <div className="font-display text-2xl font-bold text-emerald-700">
                {scoreSummary.score.toFixed(2)} / {scoreSummary.maxScore}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-sky-200 bg-sky-50 p-3">
              <div className="text-[11px] font-bold text-sky-700">Accuracy</div>
              <div className="font-display text-2xl font-bold text-sky-700">
                {scoreSummary.accuracy.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-2xl border-2 border-teal-200 bg-teal-50 p-3">
              <div className="text-[11px] font-bold text-teal-700">Correct</div>
              <div className="font-display text-2xl font-bold text-teal-700">
                {scoreSummary.correct}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-3">
              <div className="text-[11px] font-bold text-rose-700">Wrong</div>
              <div className="font-display text-2xl font-bold text-rose-600">
                {scoreSummary.wrong}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-3">
              <div className="text-[11px] font-bold text-amber-700">Neg. Penalty</div>
              <div className="font-display text-2xl font-bold text-amber-700">
                -{scoreSummary.negativeLost.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Subject Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {scoreSummary.bySubject.map((s) => (
                <div
                  key={s.name}
                  className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>{s.name}</span>
                    <span>
                      {s.correct}/{s.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400"
                      style={{ width: `${(s.correct / s.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const st = evaluateAnswer(q, responses[q.id]);
            const ua = responses[q.id];
            const isRes = resultOpen[q.id] ?? true;
            const isHint = !!hintOpen[q.id];
            const isSol = !!solutionOpen[q.id];
            return (
              <div key={q.id} className="cute-card rounded-3xl p-5 text-xs">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">
                    Q{idx + 1}. {q.topicName} ({q.type} · {q.marks}M)
                  </span>
                  {st === "correct" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct (+{q.marks})
                    </span>
                  ) : st === "wrong" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-extrabold text-rose-700">
                      <XCircle className="h-3.5 w-3.5" /> Wrong (
                      {q.type === "MCQ" ? `-${(q.marks / 3).toFixed(2)}` : "0"})
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-slate-500">
                      Skipped (0)
                    </span>
                  )}
                </div>
                <p className="mb-3 whitespace-pre-line text-sm font-semibold text-slate-800">
                  {cleanQuestionText(q.question)}
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setResultOpen((p) => ({ ...p, [q.id]: !isRes }))
                    }
                    className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-[11px] font-extrabold transition ${
                      isRes
                        ? "border-emerald-400 bg-emerald-100 text-emerald-800"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isRes ? "Hide Result" : "View Result"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHintOpen((p) => ({ ...p, [q.id]: !isHint }))
                    }
                    className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-[11px] font-extrabold transition ${
                      isHint
                        ? "border-amber-400 bg-amber-100 text-amber-900"
                        : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                    }`}
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                    {isHint ? "Hide Concept Hint" : "Concept Hint"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSolutionOpen((p) => ({ ...p, [q.id]: !isSol }))
                    }
                    className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-[11px] font-extrabold transition ${
                      isSol
                        ? "border-sky-400 bg-sky-100 text-sky-800"
                        : "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                    }`}
                  >
                    {isSol ? "Hide Solution" : "View Solution"}
                  </button>
                </div>

                {isRes && (
                  <div className="mt-3 flex flex-wrap gap-4 rounded-2xl border border-slate-200 bg-white/85 px-3.5 py-2 text-[11px] font-bold">
                    <span className="text-slate-600">
                      Your Answer:{" "}
                      <strong className="text-slate-900">
                        {ua === undefined || (Array.isArray(ua) && ua.length === 0)
                          ? "—"
                          : Array.isArray(ua)
                          ? ua.join(", ")
                          : ua}
                      </strong>
                    </span>
                    <span className="text-emerald-700">
                      Correct Answer:{" "}
                      <strong>
                        {Array.isArray(q.correctAnswer)
                          ? q.correctAnswer.join(", ")
                          : q.type === "NAT"
                            ? formatNatAnswer(q.correctAnswer)
                            : q.correctAnswer}
                      </strong>
                    </span>
                  </div>
                )}

                {isHint && (
                  <div className="mt-2.5 rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-3 font-semibold text-amber-950">
                    <span className="font-extrabold text-amber-800">Concept Hint: </span>
                    {getConceptHint(q.topicName, q.subjectId)}
                  </div>
                )}

                {isSol && (
                  <p className="mt-2.5 whitespace-pre-line rounded-2xl border border-sky-100 bg-sky-50/70 p-3 font-medium text-slate-700">
                    {cleanQuestionText(q.explanation)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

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
      <div className="space-y-4 lg:col-span-8">
        <div className="cute-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="text-xs font-extrabold text-slate-700">
            Question {currentIdx + 1} of {questions.length} ·{" "}
            <span className="text-sky-600">{currentQ.topicName}</span>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1 font-mono text-sm font-extrabold ${
              timeLeft < 300
                ? "border-rose-300 bg-rose-100 text-rose-700"
                : "border-sky-200 bg-sky-100 text-sky-700"
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatTime(timeLeft)}
          </div>
        </div>

        <div className="cute-card rounded-3xl p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-sky-200 bg-sky-100 px-3 py-0.5 font-extrabold text-sky-700">
              {currentQ.type}
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-100 px-3 py-0.5 font-bold text-amber-800">
              +{currentQ.marks}M{" "}
              {currentQ.type === "MCQ"
                ? `/ -${(currentQ.marks / 3).toFixed(2)}M`
                : "/ No Negative"}
            </span>
            <span className="font-semibold text-slate-500">{currentQ.sourceLabel}</span>
          </div>

          <p className="mb-5 whitespace-pre-line text-sm font-semibold leading-relaxed text-slate-800">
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
                      className={`flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition ${
                        isSel
                          ? "border-sky-400 bg-sky-100 text-sky-900 shadow-sm"
                          : "border-slate-200 bg-white text-slate-700 hover:border-sky-200 hover:bg-sky-50/40"
                      }`}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-300 bg-white font-mono text-xs font-extrabold text-sky-700">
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
              <label className="mb-1.5 block text-xs font-bold text-slate-600">
                Numerical Answer (use mouse/virtual calculator for exam practice):
              </label>
              <input
                type="text"
                value={typeof userAns === "string" ? userAns : ""}
                onChange={(e) =>
                  setResponses((p) => ({ ...p, [currentQ.id]: e.target.value }))
                }
                placeholder="Type numerical answer..."
                className="w-full max-w-xs rounded-2xl border-2 border-sky-200 bg-white px-4 py-2.5 font-mono text-sm font-bold text-slate-800 placeholder-slate-400 focus:border-sky-400 focus:outline-none"
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setHintOpen((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                {hintOpen[currentQ.id] ? "Hide Hint" : "Concept Hint"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setMarked((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-100"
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
                className="rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Clear
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border-2 border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-1.5 text-xs font-extrabold text-white shadow-sm hover:brightness-105 disabled:opacity-40"
              >
                Save & Next
              </button>
            </div>
          </div>

          {hintOpen[currentQ.id] && (
            <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-3.5 text-xs leading-relaxed text-amber-950">
              <div className="mb-1 flex items-center gap-1.5 font-extrabold text-amber-800">
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                Concept Hint ({currentQ.topicName})
              </div>
              <p className="font-semibold">
                {getConceptHint(currentQ.topicName, currentQ.subjectId)}
              </p>
            </div>
          )}
        </div>
      </div>

      <aside className="lg:col-span-4">
        <div className="cute-card sticky top-24 rounded-3xl p-5">
          <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Question Palette
          </div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(i)}
                className={`flex h-10 items-center justify-center rounded-xl border-2 font-mono text-xs font-extrabold transition ${paletteColor(
                  q,
                  i
                )}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-400" /> Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-rose-400" /> Not Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-violet-500" /> Marked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-slate-300 bg-white" />{" "}
              Not Visited
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPhase("submitted")}
            className="mt-5 w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 py-3 text-sm font-extrabold text-white shadow-md shadow-emerald-200 transition hover:brightness-105"
          >
            Submit Test ✨
          </button>
        </div>
      </aside>
    </div>
  );
}
