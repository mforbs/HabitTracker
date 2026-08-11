import { StyleSheet, Switch, Text, View } from 'react-native';
import FormTextInput from './FormTextInput';
import { formStyles } from './formStyles';
import { DAYS_OF_WEEK, DayOfWeek, MAX_NOTE_LENGTH } from '../../lib/habits/types';
import { colors, spacing, typography } from '../../styles/theme';

type HabitScheduleProps = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  schedule: Partial<Record<DayOfWeek, string>>;
  onChangeDay: (day: DayOfWeek, text: string) => void;
};

export default function HabitSchedule({
  enabled,
  onToggle,
  schedule,
  onChangeDay,
}: HabitScheduleProps) {
  return (
    <>
      <View style={styles.toggleRow}>
        <Text style={[formStyles.label, styles.toggleLabel]}>Scheduled</Text>
        <Switch value={enabled} onValueChange={onToggle} trackColor={{ true: colors.primary }} />
      </View>

      {enabled && (
        <View style={styles.dayList}>
          {DAYS_OF_WEEK.map(({ key, label }) => (
            <View key={key} style={styles.dayRow}>
              <Text style={styles.dayLabel}>{label}</Text>
              <FormTextInput
                style={styles.dayInput}
                value={schedule[key] ?? ''}
                onChangeText={(text) => onChangeDay(key, text)}
                placeholder={`Describe ${label}`}
                maxLength={MAX_NOTE_LENGTH}
              />
            </View>
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  toggleLabel: {
    marginTop: 0,
    marginBottom: 0,
  },
  dayList: {
    marginTop: spacing.sm,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  dayLabel: {
    ...typography.body,
    color: colors.text,
    width: 36,
  },
  dayInput: {
    flex: 1,
  },
});
