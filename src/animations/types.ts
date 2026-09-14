import type { ComponentType } from 'react';
import type { TimerStatus } from '../timer';

/**
 * The props every animation component receives from `AnimationHost`. All time
 * values are finite numbers in milliseconds, matching the timer engine.
 *
 * Animations render from these values only. They never advance, persist or
 * derive countdown state themselves.
 */
export type AnimationProps = {
  /**
   * The selected countdown duration, from `MIN_DURATION_MS` (1 second) through
   * `MAX_DURATION_MS` (24 hours).
   */
  totalTimeMs: number;
  /** Time left, from zero through `totalTimeMs`. */
  timeRemainingMs: number;
  /**
   * Elapsed fraction of the countdown, from 0 through 1. Derived from the two
   * values above by `toProgress`, so every animation agrees on it.
   */
  progress: number;
  /**
   * Playback status. Animations use it for idle visuals and finished states,
   * and to decide whether progress-driven behavior is still being emitted.
   * Physics and frame loops are not expected to stop while `paused`; see the
   * authoring guide in this folder's README.
   */
  status: TimerStatus;
};

export type AnimationComponent = ComponentType<AnimationProps>;

/**
 * A rendering or simulation engine an animation depends on. Declared so the
 * UI can describe an animation and so unsupported platforms can be diagnosed
 * from the registry rather than from a failed render.
 */
export type AnimationCapability = 'skia' | 'three' | 'physics';

export type AnimationDefinition = {
  /** Stable identifier. Persisted in preferences, so never rename one. */
  id: string;
  /** Short human-readable name for the animation selector. */
  name: string;
  /** One-line description of the visual idea. */
  description: string;
  component: AnimationComponent;
  requires: readonly AnimationCapability[];
  /**
   * True when the animation stays within a reduced-motion preference: no
   * sustained or large-scale movement. The UI selects one of these by default
   * when the device asks for reduced motion.
   */
  reducedMotionSafe: boolean;
};
