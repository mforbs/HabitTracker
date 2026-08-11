import { useEffect, useState } from 'react';
import { GestureResponderHandlers, StyleSheet, Text, View } from 'react-native';
import StatTile from './StatTile';
import SwipeHandle from './SwipeHandle';
import { getActiveHabits, getAllHabitsStreak } from '../lib/habits/storage';
import {
  getBestStreak,
  getMostConsistentHabitThisMonth,
  getPerfectDaysThisMonth,
  getWeekCompletionStats,
} from '../lib/habits/statsStorage';
import { colors, spacing, typography } from '../styles/theme';

type StatisticsScreenProps = {
  handlePanHandlers: GestureResponderHandlers;
};

type Stats = {
  currentStreak: number;
  bestStreak: number;
  weekPercent: number;
  weekDaysElapsed: number;
  perfectDaysThisMonth: number;
  mostConsistent: { name: string; percent: number } | null;
};

export default function StatisticsScreen({ handlePanHandlers }: StatisticsScreenProps) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    const habits = await getActiveHabits();
    const habitIds = habits.map((h) => h.id);

    const [currentStreak, bestStreak, week, perfectDaysThisMonth, mostConsistent] =
      await Promise.all([
        getAllHabitsStreak(habitIds),
        getBestStreak(),
        getWeekCompletionStats(habitIds),
        getPerfectDaysThisMonth(),
        getMostConsistentHabitThisMonth(habits),
      ]);

    setStats({
      currentStreak,
      bestStreak,
      weekPercent: week.percent,
      weekDaysElapsed: week.daysElapsed,
      perfectDaysThisMonth,
      mostConsistent: mostConsistent
        ? { name: mostConsistent.habit.name, percent: mostConsistent.percent }
        : null,
    });
  }

  const bestStreakDiff = stats ? stats.bestStreak - stats.currentStreak : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Statistics</Text>

      {stats && (
        <View style={styles.grid}>
          <StatTile
            wide
            showStar
            label="Current streak"
            value={`${stats.currentStreak} days`}
          />

          <View style={styles.row}>
            <StatTile
              label="Personal best"
              value={`${stats.bestStreak} days`}
              subtext={
                bestStreakDiff > 0 ? `${bestStreakDiff} days to beat it` : 'New record!'
              }
            />
            <StatTile
              label="This week"
              value={`${stats.weekPercent}%`}
              subtext={`${stats.weekDaysElapsed} of 7 days`}
            />
          </View>

          <View style={styles.row}>
            <StatTile
              label="Perfect days"
              value={`${stats.perfectDaysThisMonth}`}
              subtext="This month"
            />
            <StatTile
              label="Most consistent"
              value={stats.mostConsistent?.name ?? '—'}
              subtext={
                stats.mostConsistent ? `${stats.mostConsistent.percent}% completion` : 'No data yet'
              }
            />
          </View>
        </View>
      )}

      <View style={styles.spacer} />

      <SwipeHandle panHandlers={handlePanHandlers} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    ...typography.title,
    fontSize: 22,
    color: colors.text,
  },
  grid: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  spacer: {
    flex: 1,
  },
});
