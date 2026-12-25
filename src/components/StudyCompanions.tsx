"use client";

import React, { useEffect, useState } from "react";
import { Droplets, Eye, Heart, Play, Pause, Sparkles, X } from "lucide-react";

export const DORAEMON_STICKERS = {
  congrats: "https://media.giphy.com/media/gH4df8vh39bpUOOrwl/giphy.gif",
  party: "https://media.giphy.com/media/qiyS8dzF7dDDOpvUTN/giphy.gif",
  sparkle: "https://media.giphy.com/media/MZJKGjuo8FJWvWKv2X/giphy.gif",
  balloon: "https://media.giphy.com/media/JeD5li4yaaL3mlctle/giphy.gif",
  dance: "https://media.tenor.com/yyeKg2DU1GcAAAAM/doraemon-dancing.gif",
  clap: "https://media.tenor.com/IzFtO3HoFb8AAAAC/doraemon-clap.gif",
} as const;

export const DORAEMON_CORRECT_GIFS = [
  "https://media.giphy.com/media/gH4df8vh39bpUOOrwl/giphy.gif",
  "https://media.giphy.com/media/qiyS8dzF7dDDOpvUTN/giphy.gif",
  "https://media.tenor.com/yyeKg2DU1GcAAAAM/doraemon-dancing.gif",
  "https://media.tenor.com/iIXOsz6OOCQAAAAM/doraemon-food-happy.gif",
];

export const DORAEMON_WRONG_GIFS = [
  "https://media.tenor.com/IzFtO3HoFb8AAAAC/doraemon-clap.gif",
  "https://media.tenor.com/er0kE1mw7JcAAAAC/doraemon.gif",
  "https://media.giphy.com/media/JeD5li4yaaL3mlctle/giphy.gif",
];

export const SHINCHAN_RELAX_GIFS = [
  {
    label: "Juice Break",
    url: "https://media.tenor.com/mSGRFtkxTjAAAAAC/shin-chan-cayon-shin-chan.gif",
    note: "Sip something yummy & shake out your shoulders!",
  },
  {
    label: "Grass Dance",
    url: "https://media.tenor.com/Y-eAadlEHKkAAAAM/dancing-dance-moves.gif",
    note: "Quick happy stretch — you just crushed 10 questions!",
  },
  {
    label: "Happy Vibe",
    url: "https://media.tenor.com/ZgIRCUMksogAAAAC/sing-crayon-shin-chan.gif",
    note: "Big smile! You're getting stronger every day.",
  },
  {
    label: "Nap Time",
    url: "https://media.tenor.com/6bNk7dCMSboAAAAC/good-night.gif",
    note: "Rest your eyes for a minute, Neha!",
  },
];

const CORRECT_COMPLIMENTS = [
  "Woohoo Neha! Doraemon is doing a happy dance for you! ✨",
  "Spot on, Neha! Extra Dorayaki earned for that answer! 🥞",
  "Genius mode unlocked, Neha! GATE 2027 topper energy! 🌟",
  "Brilliant work, Neha! That concept is locked in forever! 💙",
];

const WRONG_COMPLIMENTS = [
  "No worries, Neha! Every mistake now = free marks on exam day! 💙",
  "Almost there, Neha! Doraemon is cheering you on for the next one! 👏",
  "You're brave for trying! Read the trick below and bounce back stronger! 🍀",
  "Sending Doraemon 4D-pocket luck your way, Neha! Keep going! ✨",
];

export interface DoraemonReaction {
  id: number;
  isCorrect: boolean;
  gif: string;
  message: string;
  topicName: string;
}

export function createDoraemonReaction(
  isCorrect: boolean,
  topicName: string
): DoraemonReaction {
  const gifPool = isCorrect ? DORAEMON_CORRECT_GIFS : DORAEMON_WRONG_GIFS;
  const msgPool = isCorrect ? CORRECT_COMPLIMENTS : WRONG_COMPLIMENTS;
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    isCorrect,
    gif: gifPool[Math.floor(Math.random() * gifPool.length)],
    message: msgPool[Math.floor(Math.random() * msgPool.length)],
    topicName,
  };
}

export function DoraemonReactionToast({
  reaction,
  onClose,
}: {
  reaction: DoraemonReaction | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!reaction) return;
    const t = setTimeout(onClose, 7000);
    return () => clearTimeout(t);
  }, [reaction, onClose]);

  if (!reaction) return null;

  return (
    <div
      key={reaction.id}
      className={`animate-bounce-pop fixed bottom-5 left-5 z-50 w-[345px] max-w-[92vw] overflow-hidden rounded-3xl border-2 p-3.5 shadow-2xl backdrop-blur-md ${
        reaction.isCorrect
          ? "border-emerald-300 bg-gradient-to-br from-emerald-50/95 via-white/95 to-amber-50/95"
          : "border-sky-300 bg-gradient-to-br from-sky-50/95 via-white/95 to-pink-50/95"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={reaction.gif}
            alt={reaction.isCorrect ? "Doraemon celebrating" : "Doraemon cheering"}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 pr-5">
          <div
            className={`mb-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
              reaction.isCorrect
                ? "bg-emerald-100 text-emerald-700"
                : "bg-sky-100 text-sky-700"
            }`}
          >
            <Sparkles className="h-3 w-3 text-amber-500" />
            {reaction.isCorrect ? "Doraemon Says: Yay!" : "Doraemon Cheers You On!"}
          </div>
          <p className="text-xs font-bold leading-snug text-slate-800">
            {reaction.message}
          </p>
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-500">
            {reaction.topicName}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Doraemon reaction"
          className="absolute right-2.5 top-2.5 rounded-full bg-slate-200/80 p-1 text-slate-600 hover:bg-slate-300 hover:text-slate-900"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function ShinchanBreakModal({
  open,
  solvedCount,
  onClose,
}: {
  open: boolean;
  solvedCount: number;
  onClose: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [paused, setPaused] = useState(false);
  const [activeGifIdx, setActiveGifIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(180);
    setPaused(false);
  }, [open]);

  useEffect(() => {
    if (!open || paused) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [open, paused]);

  if (!open) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const activeGif = SHINCHAN_RELAX_GIFS[activeGifIdx];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/35 p-4 backdrop-blur-md">
      <div className="animate-bounce-pop relative w-full max-w-3xl overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-br from-[#fef9e7] via-[#f0fdf4] to-[#e0f2fe] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close break modal"
          className="absolute right-4 top-4 z-10 rounded-full border-2 border-white bg-white/85 p-2 text-slate-600 shadow hover:bg-white hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: User's Cute Shinchan & Shiro Grass Nap Wallpaper */}
          <div className="relative min-h-[290px] overflow-hidden md:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/shinchan-break.jpg"
              alt="Shinchan and Shiro relaxing on sunny grass"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-900/65 via-transparent to-transparent" />
            <span className="animate-float-zzz pointer-events-none absolute left-1/3 top-1/3 font-display text-3xl font-bold text-amber-200 drop-shadow">
              Z
            </span>
            <span
              className="animate-float-zzz pointer-events-none absolute left-1/2 top-1/4 font-display text-xl font-bold text-white drop-shadow"
              style={{ animationDelay: "0.9s" }}
            >
              z
            </span>
            <span
              className="animate-float-zzz pointer-events-none absolute left-2/5 top-2/5 font-display text-base font-bold text-emerald-100 drop-shadow"
              style={{ animationDelay: "1.6s" }}
            >
              z
            </span>
            <div className="absolute bottom-3 left-3 right-3 rounded-2xl border border-white/50 bg-white/80 px-3 py-2 text-xs font-bold text-emerald-900 backdrop-blur-sm">
              Sunny grass nap time with Shinchan &amp; Shiro!
            </div>
          </div>

          {/* Right: Breathing Circle, Timer & Shinchan GIF Vibes */}
          <div className="flex flex-col justify-between gap-4 p-6 md:col-span-7">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-100 px-3 py-1 text-[11px] font-extrabold text-pink-700">
                <Heart className="h-3.5 w-3.5 fill-pink-500 text-pink-500" />
                {solvedCount > 0 && solvedCount % 10 === 0
                  ? `${solvedCount} Questions Crushed!`
                  : "10-Question Chill Break Preview"}
              </div>
              <h2 className="font-display text-3xl font-bold text-slate-800">
                Break Time, Neha! 🌼
              </h2>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600">
                Look away from the screen, roll your shoulders back, take a slow deep
                breath, and smile — you&apos;re doing amazing for GATE 2027.
              </p>
            </div>

            {/* Breathing Circle + Timer */}
            <div className="flex items-center gap-4 rounded-2xl border-2 border-emerald-200 bg-white/85 p-4 shadow-sm">
              <div className="animate-breathe flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-emerald-400 bg-emerald-100 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                Breathe
              </div>
              <div className="flex-1">
                <div className="font-mono text-3xl font-extrabold text-slate-800">
                  {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                </div>
                <div className="text-[11px] font-bold text-emerald-600">
                  Inhale 3s · Hold · Exhale 3s
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="rounded-xl border border-emerald-200 bg-emerald-100 p-2.5 text-emerald-700 hover:bg-emerald-200"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            </div>

            {/* Verified Shinchan Chill GIFs */}
            <div className="rounded-2xl border-2 border-amber-200 bg-white/85 p-3 shadow-sm">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {SHINCHAN_RELAX_GIFS.map((g, i) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setActiveGifIdx(i)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      i === activeGifIdx
                        ? "bg-amber-400 text-amber-950 shadow-sm"
                        : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-100 bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeGif.url}
                    alt={activeGif.label}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="text-xs font-bold text-slate-700">{activeGif.note}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 py-3 text-sm font-extrabold text-white shadow-md shadow-emerald-200 transition hover:brightness-105"
            >
              Refreshed! Back to Studying ✨
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WaterReminderModal({
  open,
  onDrankWater,
  onClose,
}: {
  open: boolean;
  onDrankWater: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.55);
      }
    } catch {
      // ignore autoplay blocks
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/35 p-4 backdrop-blur-sm">
      <div className="animate-bounce-pop relative w-full max-w-md overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-b from-sky-100 via-white to-cyan-50 p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss water reminder"
          className="absolute right-3.5 top-3.5 rounded-full bg-white/80 p-1.5 text-slate-600 shadow hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative mx-auto mb-3 flex h-20 w-24 items-center justify-center">
          <Droplets className="h-14 w-14 text-sky-400 drop-shadow" />
          <span className="animate-droplet absolute left-2 top-0 text-lg">💧</span>
          <span
            className="animate-droplet absolute right-2 top-0 text-sm"
            style={{ animationDelay: "0.7s" }}
          >
            💧
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold text-sky-900">
          Hydration Check, Neha! 💧
        </h2>
        <p className="mt-2 text-sm font-semibold text-slate-600">
          It&apos;s been <strong>30 minutes</strong>! Take a few sips of water right now
          and blink gently for 20 seconds to keep your brain super sharp.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onDrankWater}
            className="w-full rounded-2xl bg-gradient-to-r from-sky-400 to-cyan-400 py-3 text-sm font-extrabold text-white shadow-md shadow-sky-200 transition hover:brightness-105"
          >
            I Drank Water! (Reset 30m Timer)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl border-2 border-sky-200 bg-white py-2 text-xs font-bold text-sky-700 hover:bg-sky-50"
          >
            Snooze for a moment
          </button>
        </div>
      </div>
    </div>
  );
}

export function ScreenBreak90sModal({
  open,
  onComplete,
  onClose,
}: {
  open: boolean;
  onComplete: () => void;
  onClose: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(90);
    setPaused(false);
    // Soft gentle double-chime for eye rest
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(554.37, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.07, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.55);
      }
    } catch {
      // ignore autoplay blocks
    }
  }, [open]);

  useEffect(() => {
    if (!open || paused) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [open, paused]);

  if (!open) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = ((90 - secondsLeft) / 90) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-violet-950/35 p-4 backdrop-blur-md">
      <div className="animate-bounce-pop relative w-full max-w-xl overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-br from-[#ede9fe] via-[#fffdf7] to-[#dcfce7] p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close 90s screen break"
          className="absolute right-4 top-4 rounded-full bg-white/85 p-2 text-slate-600 shadow hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-100 px-3 py-1 text-[11px] font-extrabold text-violet-700">
          <Eye className="h-3.5 w-3.5" />
          25 Minutes Complete · 90-Sec Eye Rest
        </div>

        <h2 className="font-display text-2xl font-bold text-slate-800 sm:text-3xl">
          Mini Break with Doraemon &amp; Shinchan!
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs font-semibold text-slate-600">
          Look away from the screen at something 20 feet away, blink softly, and
          smile for 90 seconds, Neha!
        </p>

        {/* Side-by-side Doraemon + Shinchan animated GIFs */}
        <div className="my-5 grid grid-cols-2 gap-3">
          <div className="animate-float-slow flex flex-col items-center gap-2 rounded-2xl border-2 border-sky-200 bg-white/90 p-3 shadow-sm">
            <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-sky-100 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={DORAEMON_STICKERS.dance}
                alt="Doraemon dancing break"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-700">
              Doraemon Dance
            </span>
          </div>

          <div
            className="animate-float-slow flex flex-col items-center gap-2 rounded-2xl border-2 border-amber-200 bg-white/90 p-3 shadow-sm"
            style={{ animationDelay: "0.7s" }}
          >
            <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-amber-100 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SHINCHAN_RELAX_GIFS[1].url}
                alt="Shinchan dancing on grass"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
              Shinchan Stretch
            </span>
          </div>
        </div>

        {/* 90-Second Progress & Controls */}
        <div className="rounded-2xl border-2 border-emerald-200 bg-white/90 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="font-mono text-3xl font-extrabold text-slate-800">
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-100 px-3 py-2 text-xs font-bold text-violet-700 hover:bg-violet-200"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? "Resume" : "Pause"}
            </button>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-emerald-400 transition-all"
              style={{ width: `${Math.min(100, pct)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="mt-5 w-full rounded-2xl bg-gradient-to-r from-violet-400 via-sky-400 to-emerald-400 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-105"
        >
          {secondsLeft === 0
            ? "Eyes Rested! Start Next 25m Sprint ✨"
            : "I'm Ready! Reset 25m Timer"}
        </button>
      </div>
    </div>
  );
}
