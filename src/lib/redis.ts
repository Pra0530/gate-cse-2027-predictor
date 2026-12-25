import { Redis } from "@upstash/redis";

export interface ProgressRecord {
  completedDays: number[];
  solvedCount: number;
  solvedQuestionIds: string[];
  updatedAt: string | null;
}

const PROGRESS_KEY =
  process.env.PROGRESS_KEY?.trim() || "gate2027:progress:neha";

let _redis: Redis | null | undefined;

export function getRedis(): Redis | null {
  if (_redis !== undefined) return _redis;

  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    _redis = null;
    return null;
  }

  _redis = new Redis({ url, token });
  return _redis;
}

export function getProgressKey(): string {
  return PROGRESS_KEY;
}

export function normalizeCompletedDays(input: unknown): number[] {
  if (!Array.isArray(input)) return [];
  const valid = new Set<number>();
  for (const item of input) {
    const n = typeof item === "number" ? item : Number(item);
    if (Number.isInteger(n) && n >= 1 && n <= 43) {
      valid.add(n);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

export function normalizeSolvedCount(input: unknown): number {
  const n = typeof input === "number" ? input : Number(input);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.floor(n), 1_000_000);
}

export function normalizeSolvedQuestionIds(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const valid = new Set<string>();
  for (const item of input) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (trimmed.length > 0 && trimmed.length <= 80) {
      valid.add(trimmed);
    }
    if (valid.size >= 2000) break;
  }
  return Array.from(valid);
}

export function normalizeProgress(raw: unknown): ProgressRecord {
  if (!raw || typeof raw !== "object") {
    return {
      completedDays: [],
      solvedCount: 0,
      solvedQuestionIds: [],
      updatedAt: null,
    };
  }
  const obj = raw as Record<string, unknown>;
  return {
    completedDays: normalizeCompletedDays(obj.completedDays),
    solvedCount: normalizeSolvedCount(obj.solvedCount),
    solvedQuestionIds: normalizeSolvedQuestionIds(obj.solvedQuestionIds),
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : null,
  };
}
