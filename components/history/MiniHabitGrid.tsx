import { View } from 'react-native';
import { buildGrid, columnsForCount, cornerRadiiFor } from '../../lib/habits/gridLayout';
import { lightenColor } from '../../lib/habits/palette';
import { Habit } from '../../lib/habits/types';

const CORNER_RADIUS = 3;
const GAP = 1;

type MiniHabitGridProps = {
  habits: Habit[];
  completedIds: Set<string>;
  size: number;
};

// Read-only, small-scale rendition of the home screen's habit grid, used for
// a single day cell in the history calendar.
export default function MiniHabitGrid({ habits, completedIds, size }: MiniHabitGridProps) {
  if (habits.length === 0) {
    return null;
  }

  const columns = columnsForCount(habits.length);
  const squareSize = (size - GAP * (columns - 1)) / columns;
  const grid = buildGrid(habits, columns);

  return (
    <View style={{ width: size }}>
      {grid.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', marginTop: r === 0 ? 0 : GAP }}>
          {row.map((habit, c) => {
            if (!habit) {
              return null;
            }
            const completed = completedIds.has(habit.id);
            const radii = cornerRadiiFor(grid, r, c, columns, CORNER_RADIUS);
            return (
              <View
                key={habit.id}
                style={{
                  width: squareSize,
                  height: squareSize,
                  marginLeft: c === 0 ? 0 : GAP,
                  backgroundColor: completed ? habit.color : lightenColor(habit.color, 0.65),
                  borderTopLeftRadius: radii.topLeft,
                  borderTopRightRadius: radii.topRight,
                  borderBottomLeftRadius: radii.bottomLeft,
                  borderBottomRightRadius: radii.bottomRight,
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
