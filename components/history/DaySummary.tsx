import { ScrollView, StyleSheet, Text, View } from 'react-native';
import AchievementRow from '../achievements/AchievementRow';
import AllCompletedStar from '../AllCompletedStar';
import HabitSummaryRow from '../HabitSummaryRow';
import { Achievement } from '../../lib/habits/achievements';
import { formatDisplayDate, formatStreakText } from '../../lib/habits/storage';
import { Habit } from '../../lib/habits/types';
import { colors, spacing, typography } from '../../styles/theme';

const MAX_VISIBLE_ROWS = 3;
const ROW_HEIGHT = 52;

export type DayHabitSummary = {
  habit: Habit;
  completed: boolean;
};

type DaySummaryProps = {
  date: Date;
  streak: number | null;
  habitSummaries: DayHabitSummary[];
  achievements: Achievement[];
};

export default function DaySummary({ date, streak, habitSummaries, achievements }: DaySummaryProps) {
  const allCompleted = habitSummaries.length > 0 && habitSummaries.every((s) => s.completed);

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{formatDisplayDate(date)}</Text>
        <AllCompletedStar visible={allCompleted} />
      </View>

      <Text style={styles.streak}>{formatStreakText(streak, 'No streak')}</Text>

      {habitSummaries.length === 0 ? (
        <Text style={styles.emptyText}>No habits tracked this day.</Text>
      ) : (
        <ScrollView style={{ maxHeight: ROW_HEIGHT * MAX_VISIBLE_ROWS }} nestedScrollEnabled>
          {habitSummaries.map(({ habit, completed }) => (
            <HabitSummaryRow key={habit.id} habit={habit} completed={completed} style={styles.row} />
          ))}
        </ScrollView>
      )}

      <AchievementRow achievements={achievements} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.text,
    fontSize: 20,
  },
  streak: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 13,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
  row: {
    paddingVertical: spacing.xs,
  },
});
