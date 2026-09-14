import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { AppState } from 'react-native';
import {
  countdownReducer,
  createInitialCountdownState,
} from './countdown-reducer';
import { DEFAULT_DURATION_MS } from './duration';
import type { CountdownState, PersistedCountdown } from './types';

const DEFAULT_STORAGE_KEY = 'cool-timer/countdown/v1';
const TICK_INTERVAL_MS = 250;

export type UseCountdownOptions = {
  initialDurationMs?: number;
  onComplete?: () => void;
  storageKey?: string;
};

export type CountdownController = CountdownState & {
  isHydrated: boolean;
  setDuration: (durationMs: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
};

/**
 * Owns countdown time and lifecycle behavior. All public time values and input
 * arguments use milliseconds. Animation components should only consume the
 * returned values; they should never own or advance countdown state.
 */
export function useCountdown({
  initialDurationMs = DEFAULT_DURATION_MS,
  onComplete,
  storageKey = DEFAULT_STORAGE_KEY,
}: UseCountdownOptions = {}): CountdownController {
  const [state, dispatch] = useReducer(
    countdownReducer,
    initialDurationMs,
    createInitialCountdownState,
  );
  const [isHydrated, markHydrated] = useReducer(() => true, false);
  const onCompleteRef = useRef(onComplete);
  const lastCompletionCountRef = useRef(state.completionCount);
  const persistenceQueueRef = useRef(Promise.resolve());
  const appStateRef = useRef(AppState.currentState);
  const persistedRemainingTimeMs =
    state.status === 'running'
      ? state.selectedDurationMs
      : state.remainingTimeMs;

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    let isCancelled = false;

    void AsyncStorage.getItem(storageKey)
      .then((storedValue) => {
        if (isCancelled || storedValue === null) {
          return;
        }

        const countdown = JSON.parse(storedValue) as PersistedCountdown;
        dispatch({ type: 'restore', countdown, nowMs: Date.now() });
      })
      .catch(() => {
        // Corrupt or unavailable storage should not prevent the timer starting.
      })
      .finally(() => {
        if (!isCancelled) {
          markHydrated();
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const persistedCountdown: PersistedCountdown = {
      version: 1,
      status: state.status,
      selectedDurationMs: state.selectedDurationMs,
      remainingTimeMs: persistedRemainingTimeMs,
      deadlineMs: state.deadlineMs,
    };

    persistenceQueueRef.current = persistenceQueueRef.current
      .catch(() => undefined)
      .then(() =>
        AsyncStorage.setItem(storageKey, JSON.stringify(persistedCountdown)),
      );
  }, [
    isHydrated,
    persistedRemainingTimeMs,
    state.deadlineMs,
    state.selectedDurationMs,
    state.status,
    storageKey,
  ]);

  useEffect(() => {
    if (state.status !== 'running') {
      return;
    }

    dispatch({
      type: 'tick',
      nowMs: Date.now(),
      notifyCompletion: appStateRef.current === 'active',
    });
    const interval = setInterval(() => {
      dispatch({
        type: 'tick',
        nowMs: Date.now(),
        notifyCompletion: appStateRef.current === 'active',
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [state.status]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      appStateRef.current = nextState;

      if (nextState === 'active') {
        dispatch({
          type: 'tick',
          nowMs: Date.now(),
          notifyCompletion: false,
        });
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (state.completionCount > lastCompletionCountRef.current) {
      onCompleteRef.current?.();
    }

    lastCompletionCountRef.current = state.completionCount;
  }, [state.completionCount]);

  const setDuration = useCallback(
    (durationMs: number) => {
      if (isHydrated) {
        dispatch({ type: 'set-duration', durationMs });
      }
    },
    [isHydrated],
  );
  const start = useCallback(() => {
    if (isHydrated) {
      dispatch({ type: 'start', nowMs: Date.now() });
    }
  }, [isHydrated]);
  const pause = useCallback(() => {
    if (isHydrated) {
      dispatch({ type: 'pause', nowMs: Date.now() });
    }
  }, [isHydrated]);
  const resume = useCallback(() => {
    if (isHydrated) {
      dispatch({ type: 'resume', nowMs: Date.now() });
    }
  }, [isHydrated]);
  const reset = useCallback(() => {
    if (isHydrated) {
      dispatch({ type: 'reset' });
    }
  }, [isHydrated]);

  return useMemo(
    () => ({
      ...state,
      isHydrated,
      setDuration,
      start,
      pause,
      resume,
      reset,
    }),
    [isHydrated, pause, reset, resume, setDuration, start, state],
  );
}
