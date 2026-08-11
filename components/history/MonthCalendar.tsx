import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import MiniHabitGrid from './MiniHabitGrid';
import { dateToString, getDayRecordsForDates } from '../../lib/habits/storage';
import { DayRecord, Habit } from '../../lib/habits/types';
import { colors, spacing, typography } from '../../styles/theme';

const SIDE_PADDING = spacing.lg;
const CELL_GAP = 4;
const CELL_INNER_PADDING = 3;
const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

type MonthCalendarProps = {
  year: number;
  month: number; // 0-11
  habitsById: Map<string, Habit>;
  today: string;
  onPressDay: (dateStr: string) => void;
};

export default function MonthCalendar({
  year,
  month,
  habitsById,
  today,
  onPressDay,
}: MonthCalendarProps) {
  const { width } = useWindowDimensions();
  const [records, setRecords] = useState<Map<string, DayRecord> | null>(null);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // 0 = Monday

  useEffect(() => {
    let cancelled = false;
    const dates: string[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      dates.push(dateToString(new Date(year, month, d)));
    }
    getDayRecordsForDates(dates).then((map) => {
      if (!cancelled) {
        setRecords(map);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [year, month, daysInMonth]);

  const cells: (Date | null)[] = [
    ...new Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const cellSize = (width - SIDE_PADDING * 2 - CELL_GAP * 6) / 7;
  const gridSize = cellSize - CELL_INNER_PADDING * 2;

  const monthName = new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long' });
  const label = `${monthName} '${String(year).slice(-2)}`;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.week}>
        {WEEKDAY_LABELS.map((d, i) => (
          <Text key={i} style={[styles.weekdayText, { width: cellSize }]}>
            {d}
          </Text>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} style={styles.week}>
          {week.map((date, di) => {
            if (!date) {
              return <View key={di} style={{ width: cellSize, height: cellSize }} />;
            }

            const dateStr = dateToString(date);
            const isFuture = dateStr > today;
            const record = records?.get(dateStr);
            // today shows every currently-active habit (like the home grid),
            // even ones added today with no entry yet; past days only show
            // habits that actually have an entry, since we don't know what
            // was active on any earlier date
            const dayHabits =
              dateStr === today
                ? Array.from(habitsById.values()).filter((h) => h.active)
                : record
                  ? (record.entries.map((e) => habitsById.get(e.habitId)).filter(Boolean) as Habit[])
                  : [];
            const completedIds = new Set(
              (record?.entries ?? []).filter((e) => e.completed).map((e) => e.habitId)
            );
            const allCompleted = dayHabits.length > 0 && completedIds.size === dayHabits.length;

            return (
              <Pressable
                key={di}
                disabled={isFuture}
                onPress={() => onPressDay(dateStr)}
                style={[styles.cell, { width: cellSize, height: cellSize }]}
              >
                {!isFuture && dayHabits.length > 0 && (
                  <MiniHabitGrid habits={dayHabits} completedIds={completedIds} size={gridSize} />
                )}
                <View style={styles.dayNumberWrap}>
                  {allCompleted && <View style={styles.goldCircle} />}
                  <Text style={[styles.dayNumber, allCompleted && styles.dayNumberOnGold]}>
                    {date.getDate()}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIDE_PADDING,
    paddingBottom: spacing.xl,
  },
  label: {
    ...typography.title,
    fontSize: 18,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  week: {
    flexDirection: 'row',
  },
  weekdayText: {
    ...typography.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  cell: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: CELL_GAP / 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  dayNumberWrap: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldCircle: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.gold,
  },
  dayNumber: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    textShadowColor: '#fff',
    textShadowRadius: 2,
    textShadowOffset: { width: 0, height: 0 },
  },
  dayNumberOnGold: {
    color: colors.text,
  },
});
