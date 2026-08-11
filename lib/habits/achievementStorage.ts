import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACHIEVEMENTS, Achievement, AchievementContext } from './achievements';
import {
  dateToString,
  dayOfWeekFor,
  getAllDayRecords,
  getDayRecordsForDates,
  getFirstCompletionDate,
  getHabits,
  isDayComplete,
  todayDateString,
} from './storage';
import { DayOfWeek } from './types';

const ACHIEVEMENTS_KEY = '@habit_tracker/achievements';

// id -> ISO timestamp of when it was unlocked
export async function getUnlockedAchievements(): Promise<Record<string, string>> {
  const raw = await AsyncStorage.getItem(ACHIEVEMENTS_KEY);
  return raw ? JSON.parse(raw) : {};
}

async function saveUnlocked(map: Record<string, string>): Promise<void> {
  await AsyncStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(map));
}

export function getAchievementsByIds(ids: string[]): Achievement[] {
  const idSet = new Set(ids);
  return ACHIEVEMENTS.filter((a) => idSet.has(a.id));
}

// Achievements whose unlock timestamp falls on the given (local) calendar
// day — used to show a "earned today" / "earned this day" row.
export async function getAchievementsUnlockedOnDate(date: string): Promise<Achievement[]> {
  const unlocked = await getUnlockedAchievements();
  const ids = Object.entries(unlocked)
    .filter(([, isoTimestamp]) => dateToString(new Date(isoTimestamp)) === date)
    .map(([id]) => id);
  return getAchievementsByIds(ids);
}

async function buildContext(): Promise<AchievementContext> {
  const [habits, allRecords] = await Promise.all([getHabits(), getAllDayRecords()]);
  const today = new Date(`${todayDateString()}T00:00:00`);

  let totalCompletions = 0;
  let perfectDaysTotal = 0;
  let hasJan1Completion = false;
  let hasOct31Completion = false;
  let hasEarlyBird = false;
  let hasNightOwl = false;
  const perfectDates = new Set<string>();
  const perfectDaysOfWeek = new Set<DayOfWeek>();
  const completionDates: string[] = [];
  const perfectCountByMonth = new Map<string, number>();
  const perfectCountByYear = new Map<string, number>();

  for (const { date, record } of allRecords) {
    const completedEntries = record.entries.filter((e) => e.completed);
    totalCompletions += completedEntries.length;
    if (completedEntries.length > 0) {
      completionDates.push(date);
    }

    const monthDay = date.slice(5);
    if (monthDay === '01-01' && completedEntries.length > 0) {
      hasJan1Completion = true;
    }
    if (monthDay === '10-31' && completedEntries.length > 0) {
      hasOct31Completion = true;
    }

    completedEntries.forEach((e) => {
      if (!e.completedAt) {
        return;
      }
      const hour = new Date(e.completedAt).getHours();
      if (hour < 7) {
        hasEarlyBird = true;
      }
      if (hour >= 22) {
        hasNightOwl = true;
      }
    });

    if (isDayComplete(record)) {
      perfectDaysTotal += 1;
      perfectDates.add(date);
      perfectDaysOfWeek.add(dayOfWeekFor(new Date(`${date}T00:00:00`)));

      const yearMonth = date.slice(0, 7);
      perfectCountByMonth.set(yearMonth, (perfectCountByMonth.get(yearMonth) ?? 0) + 1);
      const year = date.slice(0, 4);
      perfectCountByYear.set(year, (perfectCountByYear.get(year) ?? 0) + 1);
    }
  }

  // Weekend Warrior: a Saturday and the Sunday right after it, both perfect
  let weekendWarrior = false;
  for (const date of perfectDates) {
    const d = new Date(`${date}T00:00:00`);
    if (dayOfWeekFor(d) === 'sat') {
      const sunday = new Date(d);
      sunday.setDate(d.getDate() + 1);
      if (perfectDates.has(dateToString(sunday))) {
        weekendWarrior = true;
        break;
      }
    }
  }

  // Comeback Kid: two completion-dates with an 8+ day gap between them
  completionDates.sort();
  let hasComeback = false;
  for (let i = 1; i < completionDates.length; i++) {
    const prev = new Date(`${completionDates[i - 1]}T00:00:00`);
    const curr = new Date(`${completionDates[i]}T00:00:00`);
    const gapDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (gapDays >= 8) {
      hasComeback = true;
      break;
    }
  }

  // A month/year only counts once it's fully elapsed, and only if every
  // single day in it (not just the ones with records) was perfect.
  const perfectMonths = new Set<string>();
  perfectCountByMonth.forEach((count, yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const monthEnd = new Date(year, month - 1, daysInMonth);
    if (monthEnd <= today && count === daysInMonth) {
      perfectMonths.add(yearMonth);
    }
  });

  let hasPerfectYear = false;
  perfectCountByYear.forEach((count, yearStr) => {
    const year = Number(yearStr);
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    const daysInYear = isLeap ? 366 : 365;
    const yearEnd = new Date(year, 11, 31);
    if (yearEnd <= today && count === daysInYear) {
      hasPerfectYear = true;
    }
  });

  // Best-ever streaks need a dense (gap-aware) day-by-day walk, unlike the
  // aggregates above which only need the days that actually have records.
  let bestPerfectStreak = 0;
  let bestHabitStreak = 0;
  const first = await getFirstCompletionDate();
  if (first) {
    const denseDates: string[] = [];
    const cursor = new Date(`${first}T00:00:00`);
    while (cursor <= today) {
      denseDates.push(dateToString(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    const denseRecords = await getDayRecordsForDates(denseDates);

    let currentPerfect = 0;
    const currentHabitStreaks = new Map<string, number>();
    for (const date of denseDates) {
      const record = denseRecords.get(date);
      currentPerfect = record && isDayComplete(record) ? currentPerfect + 1 : 0;
      bestPerfectStreak = Math.max(bestPerfectStreak, currentPerfect);

      habits.forEach((habit) => {
        const completed = !!record?.entries.some((e) => e.habitId === habit.id && e.completed);
        const next = completed ? (currentHabitStreaks.get(habit.id) ?? 0) + 1 : 0;
        currentHabitStreaks.set(habit.id, next);
        bestHabitStreak = Math.max(bestHabitStreak, next);
      });
    }
  }

  return {
    totalCompletions,
    perfectDaysTotal,
    bestPerfectStreak,
    bestHabitStreak,
    perfectDaysOfWeek,
    weekendWarrior,
    perfectMonths,
    hasJan1Completion,
    hasOct31Completion,
    hasEarlyBird,
    hasNightOwl,
    hasComeback,
    activeHabitCount: habits.filter((h) => h.active).length,
    hasPerfectYear,
  };
}

export type AchievementSyncResult = {
  unlocked: string[];
  revoked: string[];
};

// Re-derives stats from scratch and syncs the unlocked set to match: newly
// earned achievements get unlocked, and any that no longer hold (e.g. a
// habit completion that earned one got unticked) are revoked again. Runs on
// every completion toggle (see HomeScreen), not on every Achievements screen
// open — the screen just reads the persisted unlocked set, which is the
// whole point of storing it separately.
export async function evaluateAchievements(): Promise<AchievementSyncResult> {
  const [ctx, unlocked] = await Promise.all([buildContext(), getUnlockedAchievements()]);
  const next = { ...unlocked };
  const newlyUnlocked: string[] = [];
  const revoked: string[] = [];

  for (const achievement of ACHIEVEMENTS) {
    const isUnlocked = !!next[achievement.id];
    const isEarned = achievement.check(ctx);

    if (!isUnlocked && isEarned) {
      next[achievement.id] = new Date().toISOString();
      newlyUnlocked.push(achievement.id);
    } else if (isUnlocked && !isEarned) {
      delete next[achievement.id];
      revoked.push(achievement.id);
    }
  }

  if (newlyUnlocked.length > 0 || revoked.length > 0) {
    await saveUnlocked(next);
  }
  return { unlocked: newlyUnlocked, revoked };
}
