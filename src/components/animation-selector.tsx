import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ANIMATIONS, type AnimationId } from '../animations';
import { colors } from './theme';

export type AnimationSelectorProps = {
  selectedId: AnimationId;
  onSelect: (id: AnimationId) => void;
  /** Explains why a still animation was chosen for the viewer. */
  prefersReducedMotion?: boolean;
};

/**
 * Chooses which animation fills the stage. Switching does not touch the
 * countdown, so it can be used at any point during one.
 */
export function AnimationSelector({
  selectedId,
  onSelect,
  prefersReducedMotion = false,
}: AnimationSelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Animation</Text>
      <View style={styles.options}>
        {ANIMATIONS.map((animation) => {
          const isSelected = animation.id === selectedId;

          return (
            <Pressable
              accessibilityHint={animation.description}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              key={animation.id}
              onPress={() => onSelect(animation.id)}
              style={({ pressed }) => [
                styles.option,
                isSelected && styles.optionSelected,
                pressed && styles.optionPressed,
              ]}
            >
              <Text
                style={[styles.label, isSelected && styles.labelSelected]}
                numberOfLines={1}
              >
                {animation.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {prefersReducedMotion ? (
        <Text style={styles.hint}>
          Reduced motion is on, so a still animation is selected.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8 },
  heading: {
    color: colors.mutedText,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  option: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.accent,
    backgroundColor: 'rgba(184, 255, 101, 0.12)',
  },
  optionPressed: { opacity: 0.7 },
  label: { color: colors.mutedText, fontSize: 14, fontWeight: '600' },
  labelSelected: { color: colors.accent },
  hint: {
    color: colors.mutedText,
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 280,
  },
});
