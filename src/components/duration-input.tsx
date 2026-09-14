import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import {
  durationMsToFields,
  validateDurationFields,
  type DurationFields,
} from '../timer';
import { colors } from './theme';

const FIELDS = [
  { key: 'hours', label: 'Hours', maxLength: 2 },
  { key: 'minutes', label: 'Minutes', maxLength: 2 },
  { key: 'seconds', label: 'Seconds', maxLength: 2 },
] as const;

export type DurationInputProps = {
  selectedDurationMs: number;
  /** False while a countdown is running or paused, when duration is locked. */
  editable: boolean;
  onChangeDuration: (durationMs: number) => void;
};

/**
 * Hours, minutes and seconds inputs for the countdown duration. Every edit is
 * validated; only a valid duration reaches the timer, and an invalid one leaves
 * the previous duration in place and explains itself.
 */
export function DurationInput({
  selectedDurationMs,
  editable,
  onChangeDuration,
}: DurationInputProps) {
  const [fields, setFields] = useState(() =>
    durationMsToFields(selectedDurationMs),
  );
  const [syncedDurationMs, setSyncedDurationMs] = useState(selectedDurationMs);
  const validation = validateDurationFields(fields);

  // Pick up durations set elsewhere — a restored countdown, or a reset — without
  // rewriting what someone is in the middle of typing.
  if (syncedDurationMs !== selectedDurationMs) {
    setSyncedDurationMs(selectedDurationMs);

    if (!validation.isValid || validation.durationMs !== selectedDurationMs) {
      setFields(durationMsToFields(selectedDurationMs));
    }
  }

  const updateField = (key: keyof DurationFields, value: string) => {
    const nextFields = { ...fields, [key]: value };
    setFields(nextFields);

    const nextValidation = validateDurationFields(nextFields);

    if (nextValidation.isValid) {
      onChangeDuration(nextValidation.durationMs);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.fields}>
        {FIELDS.map(({ key, label, maxLength }) => (
          <View key={key} style={styles.field}>
            <TextInput
              accessibilityLabel={label}
              accessibilityState={{ disabled: !editable }}
              editable={editable}
              inputMode="numeric"
              maxLength={maxLength}
              onChangeText={(value) => updateField(key, value)}
              selectTextOnFocus
              style={[
                styles.input,
                !editable && styles.inputLocked,
                !validation.isValid && styles.inputInvalid,
              ]}
              value={fields[key]}
            />
            <Text style={styles.label}>{label}</Text>
          </View>
        ))}
      </View>
      {validation.isValid ? null : (
        <Text accessibilityRole="alert" style={styles.error}>
          {validation.message}
        </Text>
      )}
      {editable ? null : (
        <Text style={styles.hint}>Reset the timer to change the duration.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8 },
  fields: { flexDirection: 'row', gap: 12 },
  field: { alignItems: 'center', gap: 6 },
  input: {
    width: 72,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 22,
    textAlign: 'center',
  },
  inputLocked: { opacity: 0.5 },
  inputInvalid: { borderColor: '#ffb5b5' },
  label: {
    color: colors.mutedText,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  error: { color: '#ffb5b5', fontSize: 13, textAlign: 'center' },
  hint: { color: colors.mutedText, fontSize: 12, textAlign: 'center' },
});
