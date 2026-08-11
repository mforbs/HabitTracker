import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  GestureResponderHandlers,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DaySummary, { DayHabitSummary } from './DaySummary';
import MonthCalendar from './MonthCalendar';
import SwipeHandle from '../SwipeHandle';
import { Achievement } from '../../lib/habits/achievements';
import { getAchievementsUnlockedOnDate } from '../../lib/habits/achievementStorage';
import {
  getAllHabitsStreak,
  getDayRecord,
  getFirstCompletionDate,
  getHabits,
  todayDateString,
} from '../../lib/habits/storage';
import { Habit } from '../../lib/habits/types';
import { colors, spacing, typography } from '../../styles/theme';

type MonthKey = { year: number; month: number };

// Safety cap on how many months back we'll ever build, in case of bad data.
const MAX_MONTHS = 600;

type HistoryScreenProps = {
  handlePanHandlers: GestureResponderHandlers;
};

export default function HistoryScreen({ handlePanHandlers }: HistoryScreenProps) {
  const listRef = useRef<FlatList<MonthKey>>(null);
  const hasScrolledToEndRef = useRef(false);
  const [habitsById, setHabitsById] = useState<Map<string, Habit> | null>(null);
  const [months, setMonths] = useState<MonthKey[] | null>(null);
  const [nearTop, setNearTop] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSummaries, setSelectedSummaries] = useState<DayHabitSummary[]>([]);
  const [selectedStreak, setSelectedStreak] = useState<number | null>(null);
  const [selectedAchievements, setSelectedAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const [habits, firstCompletion] = await Promise.all([getHabits(), getFirstCompletionDate()]);
    const byId = new Map(habits.map((h) => [h.id, h]));
    setHabitsById(byId);

    const now = new Date();
    const current: MonthKey = { year: now.getFullYear(), month: now.getMonth() };
    const start: MonthKey = firstCompletion ? monthKeyForDate(firstCompletion) : current;

    // built oldest-first, so "no more history" naturally sits at the top and
    // the current month (last) is what's visible once scrolled to the end
    const list: MonthKey[] = [];
    let cursor = current;
    for (let i = 0; i < MAX_MONTHS; i++) {
      list.push(cursor);
      if (cursor.year === start.year && cursor.month === start.month) {
        break;
      }
      cursor =
        cursor.month === 0
          ? { year: cursor.year - 1, month: 11 }
          : { year: cursor.year, month: cursor.month - 1 };
    }
    list.reverse();
    setMonths(list);
  }

  async function handlePressDay(dateStr: string) {
    setSelectedDate(dateStr);
    setSelectedStreak(null);
    setSelectedSummaries([]);
    setSelectedAchievements([]);

    const record = await getDayRecord(dateStr);
    const entriesByHabitId = new Map(record.entries.map((e) => [e.habitId, e]));

    // today includes every currently-active habit (like the home grid), even
    // ones added today with no entry yet; past days only include habits that
    // actually have an entry, since we don't know what was active back then
    const relevantHabits =
      dateStr === todayDateString()
        ? Array.from(habitsById?.values() ?? []).filter((h) => h.active)
        : (record.entries.map((e) => habitsById?.get(e.habitId)).filter(Boolean) as Habit[]);

    setSelectedSummaries(
      relevantHabits.map((habit) => ({
        habit,
        completed: entriesByHabitId.get(habit.id)?.completed ?? false,
      }))
    );

    const streak = await getAllHabitsStreak(
      relevantHabits.map((h) => h.id),
      dateStr
    );
    setSelectedStreak(streak);

    setSelectedAchievements(await getAchievementsUnlockedOnDate(dateStr));
  }

  function handleScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    setNearTop(e.nativeEvent.contentOffset.y <= 40);
  }

  const showEndText = isDragging && nearTop;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>History</Text>

      {habitsById && months && (
        <FlatList
          ref={listRef}
          style={styles.list}
          data={months}
          keyExtractor={(m) => `${m.year}-${m.month}`}
          renderItem={({ item }) => (
            <MonthCalendar
              year={item.year}
              month={item.month}
              habitsById={habitsById}
              today={todayDateString()}
              onPressDay={handlePressDay}
            />
          )}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={3}
          removeClippedSubviews
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onScrollBeginDrag={() => setIsDragging(true)}
          onScrollEndDrag={() => setIsDragging(false)}
          ListHeaderComponent={
            <Text style={[styles.endText, { opacity: showEndText ? 1 : 0 }]}>No more history</Text>
          }
          onContentSizeChange={() => {
            if (!hasScrolledToEndRef.current) {
              hasScrolledToEndRef.current = true;
              listRef.current?.scrollToEnd({ animated: false });
            }
          }}
        />
      )}

      {selectedDate && (
        <DaySummary
          date={new Date(`${selectedDate}T00:00:00`)}
          streak={selectedStreak}
          habitSummaries={selectedSummaries}
          achievements={selectedAchievements}
        />
      )}

      <SwipeHandle panHandlers={handlePanHandlers} />
    </View>
  );
}

function monthKeyForDate(dateStr: string): MonthKey {
  const d = new Date(`${dateStr}T00:00:00`);
  return { year: d.getFullYear(), month: d.getMonth() };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: spacing.lg,
  },
  list: {
    flex: 1,
  },
  title: {
    ...typography.title,
    fontSize: 22,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  endText: {
    ...typography.body,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});
