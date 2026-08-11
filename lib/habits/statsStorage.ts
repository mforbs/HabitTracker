// Aggregate stats for the Statistics screen — kept separate from
// storage.ts's CRUD/read primitives since these are all derived/computed
// views over that data rather than storage operations themselves.
import {
  dateToString,
  getDayRecordsForDates,
  getFirstCompletionDate,
  isDayComplete,
  todayDateString,
} from './storage';
import { Habit } from './types';

// Longest-ever run of perfect days, scanning from the first completion up to today.
export async function getBestStreak(): Promise<number> {
  const first = await getFirstCompletionDate();
  if (!first) {
    return 0;
  }

  const dates: string[] = [];
  const cursor = new Date(`${first}T00:00:00`);
  const end = new Date(`${todayDateString()}T00:00:00`);
  while (cursor <= end) {
    dates.push(dateToString(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  const records = await getDayRecordsForDates(dates);
  let best = 0;
  let current = 0;
  for (const date of dates) {
    const record = records.get(date);
    if (record && isDayComplete(record)) {
      current += 1;
      best = Math.max(best, current);
    } else {
      current = 0;
    }
  }
  return best;
}

// Completion percentage across `habitIds` for the days elapsed so far in the
// current (Mon-start) week, plus how many days into the week we are.
export async function getWeekCompletionStats(
  habitIds: string[]
): Promise<{ percent: number; daysElapsed: number }> {
  const today = new Date(`${todayDateString()}T00:00:00`);
  const mondayOffset = (today.getDay() + 6) % 7; // Mon=0 ... Sun=6
  const daysElapsed = mondayOffset + 1;

  const dates: string[] = [];
  for (let i = 0; i < daysElapsed; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - mondayOffset + i);
    dates.push(dateToString(d));
  }

  if (habitIds.length === 0) {
    return { percent: 0, daysElapsed };
  }

  const records = await getDayRecordsForDates(dates);
  let completed = 0;
  for (const date of dates) {
    const record = records.get(date);
    if (!record) {
      continue;
    }
    completed += habitIds.filter((id) =>
      record.entries.some((e) => e.habitId === id && e.completed)
    ).length;
  }

  const possible = habitIds.length * daysElapsed;
  const percent = possible > 0 ? Math.round((completed / possible) * 100) : 0;
  return { percent, daysElapsed };
}

// Count of perfect days so far in the current calendar month.
export async function getPerfectDaysThisMonth(): Promise<number> {
  const today = new Date(`${todayDateString()}T00:00:00`);
  const daysElapsed = today.getDate();

  const dates: string[] = [];
  for (let day = 1; day <= daysElapsed; day++) {
    dates.push(dateToString(new Date(today.getFullYear(), today.getMonth(), day)));
  }

  const records = await getDayRecordsForDates(dates);
  let count = 0;
  for (const date of dates) {
    const record = records.get(date);
    if (record && isDayComplete(record)) {
      count += 1;
    }
  }
  return count;
}

// The habit completed on the most days so far this month, with its
// completion rate across the days elapsed.
export async function getMostConsistentHabitThisMonth(
  habits: Habit[]
): Promise<{ habit: Habit; percent: number } | null> {
  if (habits.length === 0) {
    return null;
  }

  const today = new Date(`${todayDateString()}T00:00:00`);
  const daysElapsed = today.getDate();

  const dates: string[] = [];
  for (let day = 1; day <= daysElapsed; day++) {
    dates.push(dateToString(new Date(today.getFullYear(), today.getMonth(), day)));
  }

  const records = await getDayRecordsForDates(dates);
  const counts = new Map<string, number>();
  for (const date of dates) {
    const record = records.get(date);
    if (!record) {
      continue;
    }
    record.entries.forEach((e) => {
      if (e.completed) {
        counts.set(e.habitId, (counts.get(e.habitId) ?? 0) + 1);
      }
    });
  }

  let best: { habit: Habit; count: number } | null = null;
  for (const habit of habits) {
    const count = counts.get(habit.id) ?? 0;
    if (count > 0 && (!best || count > best.count)) {
      best = { habit, count };
    }
  }

  if (!best) {
    return null;
  }
  const percent = daysElapsed > 0 ? Math.round((best.count / daysElapsed) * 100) : 0;
  return { habit: best.habit, percent };
}
