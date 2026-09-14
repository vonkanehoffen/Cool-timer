import {
  DEFAULT_DURATION_MS,
  MAX_DURATION_MS,
  MIN_DURATION_MS,
} from './duration';
import type { CountdownState, PersistedCountdown, TimerStatus } from './types';

export type CountdownAction =
  | { type: 'set-duration'; durationMs: number }
  | { type: 'start'; nowMs: number }
  | { type: 'pause'; nowMs: number }
  | { type: 'resume'; nowMs: number }
  | { type: 'tick'; nowMs: number; notifyCompletion: boolean }
  | { type: 'reset' }
  | { type: 'restore'; countdown: PersistedCountdown; nowMs: number };

export function createInitialCountdownState(
  durationMs = DEFAULT_DURATION_MS,
): CountdownState {
  const selectedDurationMs = isValidDuration(durationMs)
    ? durationMs
    : DEFAULT_DURATION_MS;

  return {
    status: 'idle',
    selectedDurationMs,
    remainingTimeMs: selectedDurationMs,
    deadlineMs: null,
    completionCount: 0,
  };
}

export function countdownReducer(
  state: CountdownState,
  action: CountdownAction,
): CountdownState {
  switch (action.type) {
    case 'set-duration':
      if (
        (state.status !== 'idle' && state.status !== 'completed') ||
        !isValidDuration(action.durationMs)
      ) {
        return state;
      }

      return {
        ...state,
        status: 'idle',
        selectedDurationMs: action.durationMs,
        remainingTimeMs: action.durationMs,
        deadlineMs: null,
      };

    case 'start':
      if (state.status !== 'idle' && state.status !== 'completed') {
        return state;
      }

      return {
        ...state,
        status: 'running',
        remainingTimeMs: state.selectedDurationMs,
        deadlineMs: action.nowMs + state.selectedDurationMs,
      };

    case 'pause':
      if (state.status !== 'running' || state.deadlineMs === null) {
        return state;
      }

      return applyRemainingTime(state, state.deadlineMs - action.nowMs, true);

    case 'resume':
      if (state.status !== 'paused') {
        return state;
      }

      if (state.remainingTimeMs <= 0) {
        return complete(state, true);
      }

      return {
        ...state,
        status: 'running',
        deadlineMs: action.nowMs + state.remainingTimeMs,
      };

    case 'tick':
      if (state.status !== 'running' || state.deadlineMs === null) {
        return state;
      }

      return applyRemainingTime(
        state,
        state.deadlineMs - action.nowMs,
        false,
        action.notifyCompletion,
      );

    case 'reset':
      return {
        ...state,
        status: 'idle',
        remainingTimeMs: state.selectedDurationMs,
        deadlineMs: null,
      };

    case 'restore':
      return restoreCountdown(action.countdown, action.nowMs, state);
  }
}

function applyRemainingTime(
  state: CountdownState,
  remainingTimeMs: number,
  pause: boolean,
  notifyCompletion = true,
): CountdownState {
  const clampedRemainingTimeMs = Math.max(0, remainingTimeMs);

  if (clampedRemainingTimeMs === 0) {
    return complete(state, notifyCompletion);
  }

  return {
    ...state,
    status: pause ? 'paused' : 'running',
    remainingTimeMs: clampedRemainingTimeMs,
    deadlineMs: pause ? null : state.deadlineMs,
  };
}

function complete(state: CountdownState, isLiveCompletion: boolean) {
  if (state.status === 'completed') {
    return state;
  }

  return {
    ...state,
    status: 'completed' as const,
    remainingTimeMs: 0,
    deadlineMs: null,
    completionCount: state.completionCount + (isLiveCompletion ? 1 : 0),
  };
}

function restoreCountdown(
  countdown: PersistedCountdown,
  nowMs: number,
  currentState: CountdownState,
): CountdownState {
  if (!isPersistedCountdownValid(countdown)) {
    return currentState;
  }

  const baseState: CountdownState = {
    status: countdown.status,
    selectedDurationMs: countdown.selectedDurationMs,
    remainingTimeMs: Math.min(
      countdown.selectedDurationMs,
      Math.max(0, countdown.remainingTimeMs),
    ),
    deadlineMs: countdown.deadlineMs,
    completionCount: currentState.completionCount,
  };

  if (baseState.status === 'running') {
    const remainingTimeMs = Math.max(0, baseState.deadlineMs! - nowMs);
    return remainingTimeMs === 0
      ? complete(baseState, false)
      : { ...baseState, remainingTimeMs };
  }

  if (baseState.status === 'completed') {
    return complete({ ...baseState, status: 'running' }, false);
  }

  return { ...baseState, deadlineMs: null };
}

function isValidDuration(durationMs: number): boolean {
  return (
    Number.isFinite(durationMs) &&
    durationMs >= MIN_DURATION_MS &&
    durationMs <= MAX_DURATION_MS
  );
}

function isTimerStatus(value: unknown): value is TimerStatus {
  return (
    value === 'idle' ||
    value === 'running' ||
    value === 'paused' ||
    value === 'completed'
  );
}

export function isPersistedCountdownValid(value: PersistedCountdown): boolean {
  if (
    value.version !== 1 ||
    !isTimerStatus(value.status) ||
    !isValidDuration(value.selectedDurationMs) ||
    !Number.isFinite(value.remainingTimeMs) ||
    value.remainingTimeMs < 0 ||
    value.remainingTimeMs > value.selectedDurationMs
  ) {
    return false;
  }

  return value.status !== 'running' || Number.isFinite(value.deadlineMs);
}
