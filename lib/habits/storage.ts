import AsyncStorage from '@react-native-async-storage/async-storage';
import { DayOfWeek, DayRecord, Habit, HabitEntry, MAX_HABITS } from './types';

const HABITS_KEY = '@habit_tracker/habits';
const DAY_RECORD_KEY_PREFIX = '@habit_tracker/day/';
const DAY_KEYS_BY_JS_INDEX: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MAX_STREAK_LOOKBACK_DAYS = 3650;

export function todayDateString(): string {
  return dateToString(new Date());
}

export function dateToString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dayOfWeekFor(date: Date): DayOfWeek {
  return DAY_KEYS_BY_JS_INDEX[date.getDay()];
}

export function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

// Shared streak text for the home/history day-detail panels.
export function formatStreakText(streak: number | null, noStreakLabel = 'No streak yet'): string {
  if (streak === null) {
    return 'Loading streak…';
  }
  if (streak === 0) {
    return noStreakLabel;
  }
  return `${streak} day${streak === 1 ? '' : 's'} in a row`;
}

// --- Habit definitions (name, color) ---
// Habits are never deleted from storage, only marked inactive, so past daily
// records (which reference a habit by id) can still be resolved and shown.

export async function getHabits(): Promise<Habit[]> {
  const raw = await AsyncStorage.getItem(HABITS_KEY);
  if (!raw) {
    return [];
  }
  // habits saved before the `active` field existed default to active
  const habits: (Omit<Habit, 'active'> & { active?: boolean })[] = JSON.parse(raw);
  return habits.map((h) => ({ ...h, active: h.active ?? true }));
}

export async function getActiveHabits(): Promise<Habit[]> {
  const habits = await getHabits();
  return habits.filter((h) => h.active);
}

async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export async function addHabit(input: Omit<Habit, 'id' | 'active'>): Promise<Habit> {
  const habits = await getHabits();
  const activeCount = habits.filter((h) => h.active).length;
  if (activeCount >= MAX_HABITS) {
    throw new Error(`You can only track up to ${MAX_HABITS} habits.`);
  }
  const habit: Habit = { id: generateId(), active: true, ...input };
  await saveHabits([...habits, habit]);
  return habit;
}

export async function updateHabit(
  habitId: string,
  updates: Partial<Omit<Habit, 'id'>>
): Promise<void> {
  const habits = await getHabits();
  const next = habits.map((h) => (h.id === habitId ? { ...h, ...updates } : h));
  await saveHabits(next);
}

// Soft delete: marks the habit inactive instead of removing it, so its name/
// color/description can still be resolved when looking at past daily records.
export async function archiveHabit(habitId: string): Promise<void> {
  await updateHabit(habitId, { active: false });
}

// --- Daily records (completion + notes, keyed by date) ---

export async function getDayRecord(date: string): Promise<DayRecord> {
  const raw = await AsyncStorage.getItem(DAY_RECORD_KEY_PREFIX + date);
  return raw ? JSON.parse(raw) : { date, entries: [] };
}

async function saveDayRecord(record: DayRecord): Promise<void> {
  await AsyncStorage.setItem(DAY_RECORD_KEY_PREFIX + record.date, JSON.stringify(record));
}

export async function setHabitEntry(
  date: string,
  habitId: string,
  updates: Partial<Pick<HabitEntry, 'completed' | 'note'>>
): Promise<DayRecord> {
  const record = await getDayRecord(date);
  const existing = record.entries.find((e) => e.habitId === habitId);

  // stamp the moment a habit is completed, and clear it if uncompleted,
  // so completion time is always in sync with the completed flag
  const completedAt =
    updates.completed === undefined
      ? existing?.completedAt
      : updates.completed
        ? new Date().toISOString()
        : undefined;

  const entries = existing
    ? record.entries.map((e) => (e.habitId === habitId ? { ...e, ...updates, completedAt } : e))
    : [...record.entries, { habitId, completed: false, ...updates, completedAt }];

  const next: DayRecord = { date, entries };
  await saveDayRecord(next);
  return next;
}

// Batch-fetches day records in one round trip (used to load a whole
// calendar month's worth of cells at once instead of one read per day).
export async function getDayRecordsForDates(dates: string[]): Promise<Map<string, DayRecord>> {
  const pairs = await AsyncStorage.multiGet(dates.map((date) => DAY_RECORD_KEY_PREFIX + date));
  const result = new Map<string, DayRecord>();
  pairs.forEach(([key, value], i) => {
    const date = dates[i];
    result.set(date, value ? JSON.parse(value) : { date, entries: [] });
  });
  return result;
}

// Every day record that's ever been written, sorted oldest first. Used by
// achievement evaluation, which needs to scan full history.
export async function getAllDayRecords(): Promise<{ date: string; record: DayRecord }[]> {
  const allKeys = await AsyncStorage.getAllKeys();
  const dates = allKeys
    .filter((k) => k.startsWith(DAY_RECORD_KEY_PREFIX))
    .map((k) => k.slice(DAY_RECORD_KEY_PREFIX.length))
    .sort();

  if (dates.length === 0) {
    return [];
  }

  const recordsByDate = await getDayRecordsForDates(dates);
  return dates.map((date) => ({ date, record: recordsByDate.get(date)! }));
}

// Earliest date (across all history) any habit was marked completed, used to
// bound how far back the history calendar can scroll. Null if nothing's ever
// been completed.
export async function getFirstCompletionDate(): Promise<string | null> {
  const all = await getAllDayRecords();
  for (const { date, record } of all) {
    if (record.entries.some((e) => e.completed)) {
      return date;
    }
  }
  return null;
}

// Consecutive days ending today satisfying `isSatisfiedOn`, walking backward.
// Today doesn't break the streak if it isn't satisfied yet, since the day isn't over.
async function countStreak(
  today: string,
  isSatisfiedOn: (record: DayRecord) => boolean
): Promise<number> {
  let streak = 0;

  if (isSatisfiedOn(await getDayRecord(today))) {
    streak += 1;
  }

  const cursor = new Date(`${today}T00:00:00`);
  cursor.setDate(cursor.getDate() - 1);

  for (let i = 0; i < MAX_STREAK_LOOKBACK_DAYS; i++) {
    const record = await getDayRecord(dateToString(cursor));
    if (!isSatisfiedOn(record)) {
      break;
    }
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export async function getStreak(habitId: string, today: string = todayDateString()): Promise<number> {
  return countStreak(today, (record) =>
    record.entries.some((e) => e.habitId === habitId && e.completed)
  );
}

// Consecutive days every currently active habit was completed.
export async function getAllHabitsStreak(
  habitIds: string[],
  today: string = todayDateString()
): Promise<number> {
  if (habitIds.length === 0) {
    return 0;
  }
  return countStreak(today, (record) =>
    habitIds.every((id) => record.entries.some((e) => e.habitId === id && e.completed))
  );
}

// A day counts as "perfect" if every habit tracked that day was completed
// (mirrors the gold-star/gold-circle rule used in the home and history views).
export function isDayComplete(record: DayRecord): boolean {
  return record.entries.length > 0 && record.entries.every((e) => e.completed);
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
