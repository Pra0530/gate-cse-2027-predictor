import { NextRequest, NextResponse } from "next/server";
import {
  getProgressKey,
  getRedis,
  normalizeCompletedDays,
  normalizeProgress,
  normalizeSolvedCount,
  normalizeSolvedQuestionIds,
  type ProgressRecord,
} from "../../../lib/redis";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

export async function GET() {
  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      {
        configured: false,
        completedDays: [],
        solvedCount: 0,
        solvedQuestionIds: [],
        updatedAt: null,
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const raw = await redis.get<unknown>(getProgressKey());
    const progress = normalizeProgress(raw);
    return NextResponse.json(
      { configured: true, ...progress },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    console.error("Failed to read progress from Upstash Redis:", err);
    return NextResponse.json(
      { configured: true, error: "Cloud sync temporarily unavailable" },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}

export async function PUT(request: NextRequest) {
  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      {
        configured: false,
        completedDays: [],
        solvedCount: 0,
        solvedQuestionIds: [],
        updatedAt: null,
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { configured: true, error: "Invalid JSON payload" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const mode = body.mode === "merge" ? "merge" : "replace";
  const hasDays = Array.isArray(body.completedDays);
  const hasSolved = body.solvedCount !== undefined;
  const hasSolvedIds = Array.isArray(body.solvedQuestionIds);
  const incomingDays = normalizeCompletedDays(body.completedDays);
  const incomingSolved = normalizeSolvedCount(body.solvedCount);
  const incomingSolvedIds = normalizeSolvedQuestionIds(body.solvedQuestionIds);

  try {
    const key = getProgressKey();
    const existing = normalizeProgress(await redis.get<unknown>(key));

    const nextCompletedDays =
      mode === "merge"
        ? normalizeCompletedDays([...existing.completedDays, ...incomingDays])
        : hasDays
          ? incomingDays
          : existing.completedDays;

    const nextSolvedCount = hasSolved
      ? Math.max(existing.solvedCount, incomingSolved)
      : existing.solvedCount;

    const nextSolvedQuestionIds = hasSolvedIds
      ? normalizeSolvedQuestionIds([
          ...existing.solvedQuestionIds,
          ...incomingSolvedIds,
        ])
      : existing.solvedQuestionIds;

    const nextRecord: ProgressRecord = {
      completedDays: nextCompletedDays,
      solvedCount: nextSolvedCount,
      solvedQuestionIds: nextSolvedQuestionIds,
      updatedAt: new Date().toISOString(),
    };

    await redis.set(key, nextRecord);

    return NextResponse.json(
      { configured: true, ...nextRecord },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    console.error("Failed to write progress to Upstash Redis:", err);
    return NextResponse.json(
      { configured: true, error: "Cloud sync temporarily unavailable" },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}
