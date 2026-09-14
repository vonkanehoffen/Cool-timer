export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export type CountdownState = {
  status: TimerStatus;
  selectedDurationMs: number;
  remainingTimeMs: number;
  deadlineMs: number | null;
  /**
   * Increments only when a live countdown reaches zero. Restoring an already
   * completed countdown does not increment it, which prevents a late chime.
   */
  completionCount: number;
};

export type DurationFields = {
  hours: string;
  minutes: string;
  seconds: string;
};

export type DurationValidationResult =
  { isValid: true; durationMs: number } | { isValid: false; message: string };

export type PersistedCountdown = {
  version: 1;
  status: TimerStatus;
  selectedDurationMs: number;
  remainingTimeMs: number;
  deadlineMs: number | null;
};
