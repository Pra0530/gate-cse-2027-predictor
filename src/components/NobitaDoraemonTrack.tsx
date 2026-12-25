"use client";

import React from "react";
import { Cloud, CloudOff, Flame, RefreshCw, Sparkles } from "lucide-react";

interface NobitaDoraemonTrackProps {
  completedDaysCount: number;
  totalDays: number;
  completedQuestionCount: number;
  totalQuestions: number;
  streakCount: number;
  bestStreak: number;
  todaySolved?: number;
  todayTotal?: number;
  syncStatus: "checking" | "synced" | "saving" | "local" | "error";
}

function NobitaSvg({ celebrate }: { celebrate: boolean }) {
  return (
    <svg
      viewBox="0 0 64 72"
      className={`h-14 w-12 drop-shadow-md sm:h-16 sm:w-14 ${
        celebrate ? "animate-bounce" : "animate-nobita-bob"
      }`}
      aria-label="Nobita running"
      role="img"
    >
      {/* Shadow */}
      <ellipse cx="32" cy="68" rx="14" ry="3.5" fill="rgba(15,23,42,0.14)" />

      {/* Back Leg */}
      <g className={celebrate ? "" : "animate-nobita-leg-b"}>
        <rect x="26" y="47" width="6" height="14" rx="3" fill="#fde0b8" />
        <ellipse cx="29" cy="62" rx="6" ry="3.8" fill="#ef4444" />
        <rect x="24" y="61" width="10" height="2" rx="1" fill="#ffffff" />
      </g>

      {/* Front Leg */}
      <g className={celebrate ? "" : "animate-nobita-leg-a"}>
        <rect x="33" y="47" width="6" height="14" rx="3" fill="#fcd39f" />
        <ellipse cx="37" cy="62" rx="6" ry="3.8" fill="#dc2626" />
        <rect x="32" y="61" width="10" height="2" rx="1" fill="#ffffff" />
      </g>

      {/* Back Arm */}
      <path
        d="M22 36 Q13 38 11 31"
        stroke="#fcd39f"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Navy Shorts */}
      <rect x="22" y="43" width="20" height="9" rx="3" fill="#1e3a8a" />

      {/* Yellow Polo Shirt */}
      <path
        d="M20 31 Q32 28 44 31 L42 45 L22 45 Z"
        fill="#facc15"
        stroke="#ca8a04"
        strokeWidth="1.2"
      />
      {/* White Collar */}
      <path
        d="M25 30 L32 35 L39 30 L36 28 L32 31 L28 28 Z"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="0.8"
      />

      {/* Front Arm */}
      <path
        d={celebrate ? "M42 34 Q50 24 52 17" : "M42 35 Q51 39 54 32"}
        stroke="#fde0b8"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Head */}
      <circle
        cx="32"
        cy="19"
        r="12.5"
        fill="#fde0b8"
        stroke="#d97706"
        strokeWidth="1"
      />
      {/* Hair */}
      <path
        d="M20 18 Q20 6 33 6 Q44 6 44 17 Q41 12 35 12 Q30 11 26 13 Q22 14 20 18 Z"
        fill="#1e293b"
      />
      {/* Glasses */}
      <circle cx="27.5" cy="19.5" r="4.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />
      <circle cx="37.5" cy="19.5" r="4.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />
      <line x1="32.3" y1="19.5" x2="32.7" y2="19.5" stroke="#1e293b" strokeWidth="1.6" />
      <circle cx="28.6" cy="19.5" r="1.5" fill="#0f172a" />
      <circle cx="38.6" cy="19.5" r="1.5" fill="#0f172a" />
      {/* Rosy Cheeks & Happy Smile */}
      <circle cx="23.5" cy="24" r="1.8" fill="#fda4af" opacity="0.65" />
      <circle cx="41.5" cy="24" r="1.8" fill="#fda4af" opacity="0.65" />
      <path
        d="M28.5 25.5 Q32.5 29.5 36.5 25.5"
        stroke="#9a3412"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function DoraemonSvg({ celebrate }: { celebrate: boolean }) {
  return (
    <svg
      viewBox="0 0 68 74"
      className="h-14 w-14 drop-shadow-md sm:h-16 sm:w-16"
      aria-label="Doraemon waiting at the finish line"
      role="img"
    >
      {/* Shadow */}
      <ellipse cx="34" cy="70" rx="16" ry="3.5" fill="rgba(15,23,42,0.14)" />

      {/* Feet */}
      <ellipse cx="26" cy="66" rx="7.5" ry="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
      <ellipse cx="42" cy="66" rx="7.5" ry="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />

      {/* Body */}
      <ellipse cx="34" cy="52" rx="15" ry="13" fill="#0ea5e9" stroke="#0284c7" strokeWidth="1.2" />
      {/* White Belly & Pocket */}
      <circle cx="34" cy="53" r="10.2" fill="#ffffff" />
      <path
        d="M27.5 52 Q34 52 40.5 52 A6.5 6.5 0 0 1 27.5 52 Z"
        fill="#f8fafc"
        stroke="#64748b"
        strokeWidth="1"
      />

      {/* Waving Left Arm */}
      <g className="animate-doraemon-wave">
        <path
          d="M21 44 Q11 36 10 27"
          stroke="#0ea5e9"
          strokeWidth="6.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="10" cy="26" r="4.8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
      </g>

      {/* Right Arm */}
      <path
        d={celebrate ? "M47 44 Q57 36 58 27" : "M47 45 Q54 50 56 54"}
        stroke="#0ea5e9"
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle
        cx={celebrate ? 58 : 56}
        cy={celebrate ? 26 : 55}
        r="4.8"
        fill="#ffffff"
        stroke="#94a3b8"
        strokeWidth="1"
      />

      {/* Head */}
      <circle cx="34" cy="23" r="19" fill="#0ea5e9" stroke="#0284c7" strokeWidth="1.2" />
      {/* White Inner Face */}
      <ellipse cx="34" cy="27" rx="15.5" ry="13.8" fill="#ffffff" />

      {/* Eyes */}
      <ellipse cx="29" cy="16.5" rx="4.5" ry="5.5" fill="#ffffff" stroke="#1e293b" strokeWidth="1.3" />
      <ellipse cx="39" cy="16.5" rx="4.5" ry="5.5" fill="#ffffff" stroke="#1e293b" strokeWidth="1.3" />
      <ellipse cx="30.5" cy="17.5" rx="1.6" ry="2.2" fill="#0f172a" />
      <ellipse cx="37.5" cy="17.5" rx="1.6" ry="2.2" fill="#0f172a" />
      <circle cx="30.9" cy="16.5" r="0.6" fill="#ffffff" />
      <circle cx="37.9" cy="16.5" r="0.6" fill="#ffffff" />

      {/* Red Nose & Center Line */}
      <circle cx="34" cy="22.5" r="3" fill="#ef4444" stroke="#b91c1c" strokeWidth="0.9" />
      <circle cx="33" cy="21.5" r="0.9" fill="#fecaca" />
      <line x1="34" y1="25.5" x2="34" y2="32.5" stroke="#1e293b" strokeWidth="1.2" />

      {/* Whiskers */}
      <line x1="20" y1="23.5" x2="27" y2="25" stroke="#334155" strokeWidth="1" strokeLinecap="round" />
      <line x1="19" y1="27.5" x2="26.5" y2="27.5" stroke="#334155" strokeWidth="1" strokeLinecap="round" />
      <line x1="20" y1="31.5" x2="27" y2="30" stroke="#334155" strokeWidth="1" strokeLinecap="round" />
      <line x1="48" y1="23.5" x2="41" y2="25" stroke="#334155" strokeWidth="1" strokeLinecap="round" />
      <line x1="49" y1="27.5" x2="41.5" y2="27.5" stroke="#334155" strokeWidth="1" strokeLinecap="round" />
      <line x1="48" y1="31.5" x2="41" y2="30" stroke="#334155" strokeWidth="1" strokeLinecap="round" />

      {/* Smile */}
      <path
        d="M24 31 Q34 39 44 31"
        stroke="#be123c"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Red Collar & Golden Bell */}
      <rect x="20" y="39" width="28" height="4.5" rx="2.2" fill="#ef4444" stroke="#b91c1c" strokeWidth="0.9" />
      <circle cx="34" cy="43.5" r="4.2" fill="#facc15" stroke="#a16207" strokeWidth="1.1" />
      <line x1="30.2" y1="43" x2="37.8" y2="43" stroke="#a16207" strokeWidth="1" />
      <circle cx="34" cy="44.8" r="1" fill="#713f12" />
    </svg>
  );
}

export default function NobitaDoraemonTrack({
  completedDaysCount,
  totalDays,
  completedQuestionCount,
  totalQuestions,
  streakCount,
  bestStreak,
  todaySolved = 0,
  todayTotal = 0,
  syncStatus,
}: NobitaDoraemonTrackProps) {
  const partialBoost =
    todayTotal > 0 && todaySolved > 0 && todaySolved < todayTotal
      ? (todaySolved / todayTotal) * 0.85
      : 0;
  const effectiveDays = Math.min(totalDays, completedDaysCount + partialBoost);
  const progressPct = totalDays > 0 ? Math.min(100, (effectiveDays / totalDays) * 100) : 0;
  const exactDayPct = totalDays > 0 ? Math.round((completedDaysCount / totalDays) * 100) : 0;
  const reachedDoraemon = completedDaysCount >= totalDays;
  const remainingDays = Math.max(0, totalDays - completedDaysCount);

  const speechText = reachedDoraemon
    ? "YAY! You reached Doraemon! 43/43!"
    : completedDaysCount === 0 && todaySolved === 0
      ? "Run Nobita! Start Day 1!"
      : todayTotal > 0 && todaySolved > 0 && todaySolved < todayTotal
        ? `${todaySolved}/${todayTotal} today — keep running!`
        : `${remainingDays} ${remainingDays === 1 ? "day" : "days"} to Doraemon!`;

  return (
    <div className="mt-5 rounded-3xl border-2 border-white bg-gradient-to-b from-sky-100/80 via-white/90 to-emerald-50/90 p-4 shadow-sm">
      {/* Top Stats Row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Progress:{" "}
            <strong className="text-sky-600">
              {completedDaysCount} / {totalDays} Days
            </strong>{" "}
            <span className="text-[11px] font-bold text-slate-400">
              ({exactDayPct}%)
            </span>
          </span>

          {/* Fire Streak Pill */}
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold shadow-sm ${
              streakCount > 0
                ? "border-orange-300 bg-gradient-to-r from-amber-100 via-orange-100 to-rose-100 text-orange-700"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
            title={`Current fire streak: ${streakCount} day(s)${bestStreak > 0 ? ` · Best: ${bestStreak} day(s)` : ""}`}
          >
            <Flame
              className={`h-3.5 w-3.5 ${
                streakCount > 0
                  ? "animate-fire-flicker fill-orange-500 text-orange-600"
                  : "text-slate-400"
              }`}
            />
            {streakCount}d Streak
            {bestStreak > streakCount && (
              <span className="ml-0.5 text-[10px] font-bold text-orange-500">
                (Best {bestStreak}d)
              </span>
            )}
          </span>

          {syncStatus === "synced" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              <Cloud className="h-3 w-3" /> Cloud synced
            </span>
          )}
          {syncStatus === "saving" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
              <RefreshCw className="h-3 w-3 animate-spin" /> Syncing…
            </span>
          )}
          {syncStatus === "local" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-500">
              <CloudOff className="h-3 w-3" /> Local only
            </span>
          )}
          {syncStatus === "error" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              <CloudOff className="h-3 w-3" /> Sync offline
            </span>
          )}
        </div>

        <span className="font-bold text-slate-700">
          <strong className="text-emerald-600">
            {completedQuestionCount} / {totalQuestions}
          </strong>{" "}
          questions mastered
        </span>
      </div>

      {/* Animated Nobita -> Doraemon Track */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-sky-200/80 bg-gradient-to-b from-[#d8f3ff] via-[#f0faff] to-[#dcfce7] px-3 pb-3 pt-10">
        {/* Fluffy Clouds */}
        <div className="animate-cloud-drift pointer-events-none absolute left-10 top-2 h-4 w-12 rounded-full bg-white/85 shadow-sm" />
        <div
          className="animate-cloud-drift pointer-events-none absolute left-1/3 top-4 h-3.5 w-10 rounded-full bg-white/75"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="animate-cloud-drift pointer-events-none absolute right-24 top-2.5 h-4 w-14 rounded-full bg-white/85 shadow-sm"
          style={{ animationDelay: "3s" }}
        />

        {/* Doraemon Speech Bubble */}
        <div className="pointer-events-none absolute right-3 top-2 z-20 inline-flex items-center gap-1 rounded-full border border-sky-300 bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-700 shadow-sm">
          {reachedDoraemon && <Sparkles className="h-3 w-3 text-amber-500" />}
          {speechText}
        </div>

        {/* Running Stage (Left corner -> Right corner) */}
        <div className="relative h-20 w-full">
          {/* Rainbow Meadow Track Line */}
          <div className="absolute bottom-3 left-2 right-14 h-3 overflow-hidden rounded-full border border-white/80 bg-emerald-100/90 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-sky-400 transition-all duration-700 ease-out"
              style={{ width: `${Math.max(progressPct > 0 ? 4 : 0, progressPct)}%` }}
            />
          </div>

          {/* Phase Milestone Dots along the track */}
          {[
            { day: 11, label: "P1" },
            { day: 22, label: "P2" },
            { day: 33, label: "P3" },
          ].map((m) => {
            const leftPct = (m.day / totalDays) * 100;
            const passed = completedDaysCount >= m.day;
            return (
              <div
                key={m.label}
                className="pointer-events-none absolute bottom-1.5 z-10 -translate-x-1/2"
                style={{ left: `calc(${leftPct}% * 0.82 + 12px)` }}
              >
                <div
                  className={`mx-auto h-3 w-3 rounded-full border-2 border-white shadow ${
                    passed ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                />
                <span className="mt-0.5 block text-center font-mono text-[9px] font-extrabold text-slate-500">
                  {m.label}
                </span>
              </div>
            );
          })}

          {/* Nobita Runner (moves smoothly from left end corner to right end corner) */}
          <div
            className="absolute bottom-3 z-20 -translate-x-1/2 transition-all duration-700 ease-out"
            style={{
              left: `clamp(26px, calc(${progressPct}% * 0.80 + 26px), calc(100% - 76px))`,
            }}
          >
            <NobitaSvg celebrate={reachedDoraemon} />
          </div>

          {/* Doraemon waiting at the right end corner */}
          <div className="absolute bottom-2 right-0 z-20">
            {reachedDoraemon && (
              <Sparkles className="absolute -left-2 -top-2 h-4 w-4 animate-bounce text-amber-400" />
            )}
            <DoraemonSvg celebrate={reachedDoraemon} />
          </div>

          {/* Tiny Start / Finish Labels */}
          <span className="pointer-events-none absolute bottom-0 left-1 font-mono text-[9px] font-extrabold uppercase tracking-wider text-emerald-700/80">
            Start · D1
          </span>
          <span className="pointer-events-none absolute bottom-0 right-1 font-mono text-[9px] font-extrabold uppercase tracking-wider text-sky-700/90">
            Doraemon · D43
          </span>
        </div>
      </div>
    </div>
  );
}
