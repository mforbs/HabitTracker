import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import HabitSquare, { CORNER_RADIUS } from './HabitSquare';
import { buildGrid, columnsForCount, cornerRadiiFor } from '../../lib/habits/gridLayout';
import { Habit } from '../../lib/habits/types';
import { colors, spacing, typography } from '../../styles/theme';

const MAX_SQUARE_SIZE = 96;
const SIDE_PADDING = spacing.lg;

type HabitGridProps = {
  habits: Habit[];
  completedIds: Set<string>;
  selectedHabitId: string | null;
  onPressHabit: (habit: Habit) => void;
};

export default function HabitGrid({
  habits,
  completedIds,
  selectedHabitId,
  onPressHabit,
}: HabitGridProps) {
  const { width } = useWindowDimensions();

  if (habits.length === 0) {
    return <Text style={styles.emptyText}>No habits yet. Add some from the menu.</Text>;
  }

  const containerWidth = width - SIDE_PADDING * 2;
  const columns = columnsForCount(habits.length);
  const squareSize = Math.min(MAX_SQUARE_SIZE, containerWidth / columns);
  const grid = buildGrid(habits, columns);

  return (
    <View style={{ width: squareSize * columns }}>
      {grid.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((habit, c) => {
            if (!habit) {
              return null;
            }
            return (
              <HabitSquare
                key={habit.id}
                habit={habit}
                size={squareSize}
                completed={completedIds.has(habit.id)}
                selected={habit.id === selectedHabitId}
                onPress={() => onPressHabit(habit)}
                cornerRadii={cornerRadiiFor(grid, r, c, columns, CORNER_RADIUS)}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
});
