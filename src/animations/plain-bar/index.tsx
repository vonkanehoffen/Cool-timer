import { StyleSheet, View } from 'react-native';
import type { AnimationProps } from '../types';

const TRACK_COLOR = 'rgba(255, 255, 255, 0.08)';
const FILL_COLORS = {
  idle: '#3c4a5a',
  running: '#b8ff65',
  paused: '#7c9a53',
  completed: '#d5f4b5',
} as const;

/**
 * An engine-free animation: a bar that fills as the countdown elapses. It is
 * the simpler visual option for reduced-motion preferences, and the reference
 * implementation of the props contract for new animations.
 */
export default function PlainBar({ progress, status }: AnimationProps) {
  const fillFraction = status === 'idle' ? 0 : progress;

  return (
    <View style={styles.track}>
      <View
        style={[
          styles.fill,
          {
            width: `${fillFraction * 100}%`,
            backgroundColor: FILL_COLORS[status],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: 24,
    borderRadius: 12,
    backgroundColor: TRACK_COLOR,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 12 },
});
