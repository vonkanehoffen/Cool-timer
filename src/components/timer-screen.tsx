import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  AnimationHost,
  DEFAULT_ANIMATION_ID,
  type AnimationId,
} from '../animations';
import { useCountdown } from '../timer';
import { DurationInput } from './duration-input';
import { colors } from './theme';
import { TimeDisplay } from './time-display';
import { TimerButton } from './timer-button';

/** Wide enough to put the controls beside the stage rather than below it. */
const WIDE_LAYOUT_MIN_WIDTH = 720;

const PRIMARY_LABELS = {
  idle: 'Start',
  running: 'Pause',
  paused: 'Resume',
  completed: 'Start again',
} as const;

/**
 * The timer screen: a stage for the selected animation and the global controls
 * that drive the countdown behind it. The controls sit below the stage in
 * portrait and beside it when the window is wide enough.
 */
export function TimerScreen() {
  const timer = useCountdown();
  const { width, height } = useWindowDimensions();
  const [animationId] = useState<AnimationId>(DEFAULT_ANIMATION_ID);
  const isWideLayout = width >= WIDE_LAYOUT_MIN_WIDTH && width > height;
  const isDurationEditable =
    timer.isHydrated &&
    (timer.status === 'idle' || timer.status === 'completed');

  const onPrimaryPress = () => {
    if (timer.status === 'running') {
      timer.pause();
    } else if (timer.status === 'paused') {
      timer.resume();
    } else {
      timer.start();
    }
  };

  return (
    <View style={styles.root}>
      <View style={[styles.layout, isWideLayout && styles.layoutWide]}>
        <View style={styles.stage}>
          <AnimationHost
            animationId={animationId}
            totalTimeMs={timer.selectedDurationMs}
            timeRemainingMs={timer.remainingTimeMs}
            status={timer.status}
            style={styles.animation}
          />
        </View>
        <View style={[styles.panel, isWideLayout && styles.panelWide]}>
          <TimeDisplay
            remainingTimeMs={timer.remainingTimeMs}
            status={timer.status}
          />
          <DurationInput
            selectedDurationMs={timer.selectedDurationMs}
            editable={isDurationEditable}
            onChangeDuration={timer.setDuration}
          />
          <View style={styles.controls}>
            <TimerButton
              label={PRIMARY_LABELS[timer.status]}
              onPress={onPrimaryPress}
              disabled={!timer.isHydrated}
              variant="primary"
            />
            <TimerButton
              label="Reset"
              onPress={timer.reset}
              disabled={!timer.isHydrated || timer.status === 'idle'}
            />
          </View>
        </View>
      </View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  layout: { flex: 1, padding: 20, gap: 20 },
  layoutWide: { flexDirection: 'row', alignItems: 'stretch' },
  stage: {
    flex: 1,
    minHeight: 160,
    borderRadius: 20,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  animation: { paddingHorizontal: 24 },
  panel: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 8,
  },
  panelWide: { width: 320, paddingVertical: 0 },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
});
