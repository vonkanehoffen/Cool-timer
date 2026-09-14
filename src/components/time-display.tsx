import { StyleSheet, Text, View } from 'react-native';
import { SECOND_MS, type TimerStatus } from '../timer';
import { colors } from './theme';

const STATUS_LABELS: Record<TimerStatus, string> = {
  idle: 'Ready',
  running: 'Counting down',
  paused: 'Paused',
  completed: 'Time’s up!',
};

/**
 * Formats remaining milliseconds as `M:SS`, or `H:MM:SS` once an hour or more
 * is left. Seconds round up, so the display only reads zero at completion.
 */
export function formatRemainingTime(remainingTimeMs: number): string {
  const totalSeconds = Math.ceil(Math.max(0, remainingTimeMs) / SECOND_MS);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedSeconds = String(seconds).padStart(2, '0');

  if (hours === 0) {
    return `${minutes}:${paddedSeconds}`;
  }

  return `${hours}:${String(minutes).padStart(2, '0')}:${paddedSeconds}`;
}

export type TimeDisplayProps = {
  remainingTimeMs: number;
  status: TimerStatus;
};

/**
 * The textual countdown. It stays readable regardless of which animation is
 * selected, or whether one could be rendered at all.
 */
export function TimeDisplay({ remainingTimeMs, status }: TimeDisplayProps) {
  const time = formatRemainingTime(remainingTimeMs);

  return (
    <View style={styles.container}>
      <Text
        accessibilityRole="timer"
        accessibilityLabel={`${time} remaining`}
        style={[styles.time, status === 'completed' && styles.timeCompleted]}
      >
        {time}
      </Text>
      <Text
        style={[
          styles.status,
          status === 'completed' && styles.statusCompleted,
        ]}
      >
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 4 },
  time: {
    color: colors.text,
    fontSize: 64,
    fontWeight: '200',
    fontVariant: ['tabular-nums'],
  },
  timeCompleted: { color: colors.accent },
  status: {
    color: colors.mutedText,
    fontSize: 13,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  statusCompleted: { color: colors.accent },
});
