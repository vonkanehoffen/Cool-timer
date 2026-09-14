/**
 * Converts engine time values into the normalized progress every animation
 * renders from: 0 at the start of a countdown through 1 at completion.
 *
 * A zero-length or otherwise invalid duration has no meaningful elapsed
 * fraction, so it resolves to 1: a countdown with no time in it is already
 * over, and reporting 1 keeps an animation from stalling at its initial frame.
 * The timer engine rejects durations under one second, so this only guards
 * against unvalidated input.
 */
export function toProgress(
  totalTimeMs: number,
  timeRemainingMs: number,
): number {
  if (!Number.isFinite(totalTimeMs) || totalTimeMs <= 0) {
    return 1;
  }

  if (!Number.isFinite(timeRemainingMs)) {
    return 1;
  }

  const elapsedMs = totalTimeMs - timeRemainingMs;

  return Math.min(1, Math.max(0, elapsedMs / totalTimeMs));
}
