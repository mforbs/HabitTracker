import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { lightenColor } from '../lib/habits/palette';
import { Habit } from '../lib/habits/types';
import { colors, spacing, typography } from '../styles/theme';

type HabitSummaryRowProps = {
  habit: Habit;
  // when provided, dims the color square for habits that weren't completed
  completed?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function HabitSummaryRow({ habit, completed, style }: HabitSummaryRowProps) {
  const squareColor = completed === false ? lightenColor(habit.color, 0.65) : habit.color;

  return (
    <View style={[styles.row, style]}>
      <View style={[styles.colorSquare, { backgroundColor: squareColor }]} />
      <View style={styles.textGroup}>
        <Text style={styles.name}>{habit.name}</Text>
        {!!habit.description && <Text style={styles.description}>{habit.description}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  colorSquare: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  textGroup: {
    flex: 1,
  },
  name: {
    ...typography.body,
    color: colors.text,
  },
  description: {
    ...typography.body,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
});
