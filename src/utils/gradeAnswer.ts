export interface NatRange {
  min: number;
  max: number;
}

const RANGE_PATTERN =
  /^(-?\d+(?:\.\d+)?)\s*(?:to|:|–|—)\s*(-?\d+(?:\.\d+)?)$/i;

function parseNumericToken(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, "");
  if (cleaned === "") return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * Parses official GATE NAT answer keys into one or more numeric [min, max] ranges.
 * Supports:
 * - Single number: "42", "-3.5", "4,096"
 * - "X to Y" ranges: "3 to 3", "9.5 to 9.5", "10 to 12"
 * - "X : Y" ranges: "50 : 52", "7.07:7.09", "1100 : 1300"
 * - Semicolon-separated multi-ranges: "13.3:13.3;13.5:13.5", "819 : 820 ; 205 : 205"
 */
export function parseNatRanges(expected: string): NatRange[] {
  const segments = expected
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  const ranges: NatRange[] = [];

  for (const seg of segments) {
    const match = seg.match(RANGE_PATTERN);
    if (match) {
      const a = parseNumericToken(match[1]);
      const b = parseNumericToken(match[2]);
      if (a !== null && b !== null) {
        ranges.push({ min: Math.min(a, b), max: Math.max(a, b) });
      }
      continue;
    }

    const single = parseNumericToken(seg);
    if (single !== null) {
      ranges.push({ min: single, max: single });
    }
  }

  return ranges;
}

/**
 * Grades a user's NAT input against an official GATE answer key.
 */
export function isNatAnswerCorrect(
  input: string | number,
  expected: string | number,
  tolerance = 0.02,
): boolean {
  const cleanIn = String(input ?? "").trim();
  const cleanExp = String(expected ?? "").trim();
  if (!cleanIn || !cleanExp) return false;
  if (cleanIn === cleanExp) return true;

  const userNum = parseNumericToken(cleanIn);
  if (userNum === null) return false;

  const ranges = parseNatRanges(cleanExp);
  if (ranges.length === 0) return false;

  return ranges.some(
    ({ min, max }) =>
      userNum >= min - tolerance && userNum <= max + tolerance,
  );
}

/**
 * Formats official GATE NAT answer keys for clean display:
 * - "3 to 3" -> "3"
 * - "50 : 52" -> "50 – 52"
 * - "13.3:13.3;13.5:13.5" -> "13.3 or 13.5"
 */
export function formatNatAnswer(expected: string | number): string {
  const raw = String(expected ?? "").trim();
  if (!raw) return "";

  const ranges = parseNatRanges(raw);
  if (ranges.length === 0) return raw;

  return ranges
    .map(({ min, max }) => (min === max ? String(min) : `${min} – ${max}`))
    .join(" or ");
}
