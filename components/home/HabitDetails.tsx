import { StyleSheet, Text, View } from 'react-native';
import AchievementRow from '../achievements/AchievementRow';
import AllCompletedStar from '../AllCompletedStar';
import { Achievement } from '../../lib/habits/achievements';
import { formatStreakText } from '../../lib/habits/storage';
import { colors, spacing, typography } from '../../styles/theme';

type HabitDetailsProps = {
  title: string;
  color?: string;
  description?: string;
  note?: string;
  streak: number | null;
  allCompleted?: boolean;
  achievements?: Achievement[];
};

export default function HabitDetails({
  title,
  color,
  description,
  note,
  streak,
  allCompleted,
  achievements,
}: HabitDetailsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        {!!color && <View style={[styles.colorDot, { backgroundColor: color }]} />}
        <Text style={styles.title}>{title}</Text>
        <AllCompletedStar visible={allCompleted} />
      </View>

      {!!description && <Text style={styles.description}>{description}</Text>}

      {!!note && <Text style={styles.note}>Today: {note}</Text>}

      <Text style={styles.streak}>{formatStreakText(streak)}</Text>

      {!!achievements && <AchievementRow achievements={achievements} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    // reserves enough room for the tallest state (description + a scheduled
    // day's note) so selecting a habit doesn't visibly resize the panel
    minHeight: 190,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
  },
  title: {
    ...typography.title,
    color: colors.text,
    fontSize: 20,
  },
  description: {
    ...typography.body,
    color: colors.text,
    marginTop: spacing.sm,
  },
  note: {
    ...typography.body,
    color: colors.text,
    marginTop: spacing.sm,
  },
  streak: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 13,
    marginTop: spacing.md,
  },
});
