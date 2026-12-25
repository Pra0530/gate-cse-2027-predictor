"use client";

import React, { useEffect, useState } from "react";
import { Droplets, Heart, Play, Pause, Sparkles, X } from "lucide-react";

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
    label: "Nap Time",
    url: "https://media.tenor.com/6bNk7dCMSboAAAAC/good-night.gif",
    note: "Rest your eyes for a minute, Neha!",
  },
  {
    label: "Juice Break",
    url: "https://media.tenor.com/mSGRFtkxTjAAAAAC/shin-chan-cayon-shin-chan.gif",
    note: "Sip something yummy & shake out your shoulders.",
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
    const t = setTimeout(onClose, 6500);
    return () => clearTimeout(t);
  }, [reaction, onClose]);

  if (!reaction) return null;

  return (
    <div
      key={reaction.id}
      className="animate-bounce-pop fixed bottom-5 right-5 z-50 w-[330px] max-w-[92vw] overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-md"
      style={{
        borderColor: reaction.isCorrect
          ? "rgba(52, 211, 153, 0.55)"
          : "rgba(96, 165, 250, 0.55)",
        backgroundColor: reaction.isCorrect
          ? "rgba(6, 78, 59, 0.92)"
          : "rgba(15, 23, 42, 0.95)",
      }}
    >
      <div className="flex items-start gap-3 p-3.5">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={reaction.gif}
            alt={reaction.isCorrect ? "Doraemon celebrating" : "Doraemon cheering"}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 pr-4">
          <div className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            <Sparkles className="h-3 w-3 text-amber-300" />
            {reaction.isCorrect ? "Doraemon Says: Yay!" : "Doraemon Cheers You On!"}
          </div>
          <p className="text-xs font-semibold leading-snug text-white">
            {reaction.message}
          </p>
          <p className="mt-1 truncate text-[10px] text-white/70">
            Topic: {reaction.topicName}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Doraemon reaction"
          className="absolute right-2.5 top-2.5 rounded-full bg-black/25 p-1 text-white/80 hover:bg-black/45 hover:text-white"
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
  const [secondsLeft, setSecondsLeft] = useState(180); // 3 min relax break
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="animate-bounce-pop relative w-full max-w-3xl overflow-hidden rounded-3xl border border-emerald-400/40 bg-gradient-to-br from-emerald-950/95 via-slate-900/95 to-sky-950/95 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close break modal"
          className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-slate-900/80 p-2 text-slate-200 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: User's Cute Shinchan & Shiro Grass Nap Wallpaper */}
          <div className="relative min-h-[280px] overflow-hidden md:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/shinchan-break.jpg"
              alt="Shinchan and Shiro relaxing on sunny grass"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-transparent to-transparent" />
            {/* Animated floating Zzz bubbles */}
            <span className="animate-float-zzz pointer-events-none absolute left-1/3 top-1/3 font-mono text-2xl font-black text-amber-200 drop-shadow">
              Z
            </span>
            <span
              className="animate-float-zzz pointer-events-none absolute left-1/2 top-1/4 font-mono text-lg font-black text-white drop-shadow"
              style={{ animationDelay: "0.9s" }}
            >
              z
            </span>
            <span
              className="animate-float-zzz pointer-events-none absolute left-2/5 top-2/5 font-mono text-sm font-black text-emerald-200 drop-shadow"
              style={{ animationDelay: "1.6s" }}
            >
              z
            </span>
            <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-white/20 bg-black/45 px-3 py-2 text-xs text-emerald-100 backdrop-blur-sm">
              Take a sunny nap break with Shinchan &amp; Shiro, Neha!
            </div>
          </div>

          {/* Right: Breathing Circle, Timer & Shinchan GIF Vibes */}
          <div className="flex flex-col justify-between gap-4 p-6 md:col-span-7">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[11px] font-bold text-amber-200">
                <Heart className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                {solvedCount > 0 && solvedCount % 10 === 0
                  ? `${solvedCount} Questions Crushed!`
                  : "10-Question Chill Break Preview"}
              </div>
              <h2 className="text-2xl font-bold text-white">
                Break Time, Neha!
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-emerald-100/85">
                Look away from the screen, roll your shoulders back, take a slow deep
                breath, and smile — you&apos;re doing amazing for GATE 2027.
              </p>
            </div>

            {/* Breathing Circle + Timer */}
            <div className="flex items-center gap-4 rounded-2xl border border-emerald-500/30 bg-slate-950/60 p-4">
              <div className="animate-breathe flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-emerald-400 bg-emerald-500/20 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Breathe
              </div>
              <div className="flex-1">
                <div className="font-mono text-3xl font-bold text-white">
                  {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                </div>
                <div className="text-[11px] text-emerald-300">
                  Inhale 3s · Hold · Exhale 3s
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="rounded-xl border border-emerald-400/40 bg-emerald-500/20 p-2.5 text-emerald-200 hover:bg-emerald-500/30"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            </div>

            {/* Verified Shinchan Chill GIFs */}
            <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-3">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {SHINCHAN_RELAX_GIFS.map((g, i) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setActiveGifIdx(i)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      i === activeGifIdx
                        ? "bg-amber-400 text-slate-950"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeGif.url}
                    alt={activeGif.label}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="text-xs font-medium text-slate-200">
                  {activeGif.note}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Refreshed! Back to Questions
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
    // Gentle soft chime via Web Audio API (no external audio file needed)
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="animate-bounce-pop relative w-full max-w-md overflow-hidden rounded-3xl border border-sky-400/50 bg-gradient-to-b from-sky-950/95 to-slate-900/95 p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss water reminder"
          className="absolute right-3.5 top-3.5 rounded-full bg-white/10 p-1.5 text-sky-100 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Animated falling water droplets */}
        <div className="relative mx-auto mb-4 flex h-20 w-24 items-center justify-center">
          <Droplets className="h-14 w-14 text-sky-400 drop-shadow-lg" />
          <span className="animate-droplet absolute left-2 top-0 text-lg">💧</span>
          <span
            className="animate-droplet absolute right-2 top-0 text-sm"
            style={{ animationDelay: "0.7s" }}
          >
            💧
          </span>
        </div>

        <h2 className="text-2xl font-bold text-white">
          Hydration Check, Neha!
        </h2>
        <p className="mt-2 text-sm text-sky-100/90">
          It&apos;s been <strong>30 minutes</strong>! Take a few sips of water right now
          and blink gently for 20 seconds to keep your brain super sharp.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onDrankWater}
            className="w-full rounded-xl bg-sky-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400"
          >
            I Drank Water! (Reset 30m Timer)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-sky-400/30 bg-transparent py-2 text-xs font-medium text-sky-200 hover:bg-sky-500/10"
          >
            Snooze for a moment
          </button>
        </div>
      </div>
    </div>
  );
}
