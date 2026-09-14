import { Suspense, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { TimerStatus } from '../timer';
import { AnimationBoundary } from './animation-boundary';
import { toProgress } from './progress';
import { findAnimation } from './registry';

export type AnimationHostProps = {
  /** Registry id of the animation to render. */
  animationId: string;
  totalTimeMs: number;
  timeRemainingMs: number;
  status: TimerStatus;
  style?: StyleProp<ViewStyle>;
};

/**
 * Renders the selected animation and supplies the shared props contract.
 *
 * The host owns no countdown state, so switching animations mid-countdown
 * mounts a different component against the same running timer. The incoming
 * animation receives the current progress on its first render, so it starts in
 * step rather than from the beginning.
 *
 * A reset — any transition back to `idle` — remounts the animation, which tears
 * down its frame loops, physics world and rendering resources through ordinary
 * effect cleanup and rebuilds it empty. Authors therefore only need cleanup in
 * their effects, not a separate reset path.
 */
export function AnimationHost({
  animationId,
  totalTimeMs,
  timeRemainingMs,
  status,
  style,
}: AnimationHostProps) {
  const [lifecycle, setLifecycle] = useState({ status, runCount: 0 });

  if (lifecycle.status !== status) {
    setLifecycle({
      status,
      runCount: status === 'idle' ? lifecycle.runCount + 1 : lifecycle.runCount,
    });
  }

  const animation = findAnimation(animationId);

  if (animation === undefined) {
    return (
      <View style={[styles.stage, style]}>
        <Text accessibilityRole="alert" style={styles.message}>
          That animation is no longer available.
        </Text>
      </View>
    );
  }

  const Animation = animation.component;

  return (
    <View style={[styles.stage, style]}>
      <AnimationBoundary
        key={`${animation.id}:${lifecycle.runCount}`}
        name={animation.name}
      >
        <Suspense
          fallback={
            <Text style={styles.message}>Loading {animation.name}…</Text>
          }
        >
          <Animation
            totalTimeMs={totalTimeMs}
            timeRemainingMs={timeRemainingMs}
            progress={toProgress(totalTimeMs, timeRemainingMs)}
            status={status}
          />
        </Suspense>
      </AnimationBoundary>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  message: { color: '#a4b0c1', textAlign: 'center' },
});
