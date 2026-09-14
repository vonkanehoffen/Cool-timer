import type { DurationFields, DurationValidationResult } from './types';

export const SECOND_MS = 1_000;
export const MINUTE_MS = 60 * SECOND_MS;
export const HOUR_MS = 60 * MINUTE_MS;

export const MIN_DURATION_MS = SECOND_MS;
export const MAX_DURATION_MS = 24 * HOUR_MS;
export const DEFAULT_DURATION_MS = 5 * MINUTE_MS;

const WHOLE_NUMBER_PATTERN = /^\d+$/;

function parseField(value: string): number | null {
  const trimmedValue = value.trim();

  if (trimmedValue === '') {
    return 0;
  }

  if (!WHOLE_NUMBER_PATTERN.test(trimmedValue)) {
    return null;
  }

  const parsedValue = Number(trimmedValue);
  return Number.isSafeInteger(parsedValue) ? parsedValue : null;
}

/** Converts hours/minutes/seconds input into the engine's millisecond unit. */
export function validateDurationFields(
  fields: DurationFields,
): DurationValidationResult {
  const hours = parseField(fields.hours);
  const minutes = parseField(fields.minutes);
  const seconds = parseField(fields.seconds);

  if (hours === null || minutes === null || seconds === null) {
    return { isValid: false, message: 'Use whole numbers only.' };
  }

  if (minutes > 59 || seconds > 59) {
    return {
      isValid: false,
      message: 'Minutes and seconds must be between 0 and 59.',
    };
  }

  const durationMs =
    hours * HOUR_MS + minutes * MINUTE_MS + seconds * SECOND_MS;

  if (durationMs < MIN_DURATION_MS) {
    return {
      isValid: false,
      message: 'Choose a duration of at least 1 second.',
    };
  }

  if (durationMs > MAX_DURATION_MS) {
    return {
      isValid: false,
      message: 'Choose a duration of at most 24 hours.',
    };
  }

  return { isValid: true, durationMs };
}

export function durationMsToFields(durationMs: number): DurationFields {
  const clampedDurationMs = Math.min(
    MAX_DURATION_MS,
    Math.max(0, Math.floor(durationMs)),
  );
  const totalSeconds = Math.floor(clampedDurationMs / SECOND_MS);

  return {
    hours: String(Math.floor(totalSeconds / 3_600)),
    minutes: String(Math.floor((totalSeconds % 3_600) / 60)),
    seconds: String(totalSeconds % 60),
  };
}
