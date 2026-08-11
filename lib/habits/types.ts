export const MAX_HABITS = 10;

export const MAX_NAME_LENGTH = 40;
export const MAX_DESCRIPTION_LENGTH = 120;
export const MAX_NOTE_LENGTH = 60;

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export const DAYS_OF_WEEK: { key: DayOfWeek; label: string }[] = [
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' },
  { key: 'sat', label: 'Sat' },
  { key: 'sun', label: 'Sun' },
];

export type Habit = {
  id: string;
  name: string;
  color: string; // hex code, e.g. "#FF6B6B"
  description?: string;
  scheduleEnabled?: boolean;
  // per-day description overrides, keyed by day of week
  schedule?: Partial<Record<DayOfWeek, string>>;
  // inactive habits are kept (not deleted) so past daily records still resolve
  active: boolean;
};

export type HabitEntry = {
  habitId: string;
  completed: boolean;
  // ISO 8601 timestamp of when the habit was marked completed, so we can
  // show stats like time-of-day trends rather than just a completed count.
  completedAt?: string;
  note?: string;
};

// date is an ISO calendar day, e.g. "2026-08-06"
export type DayRecord = {
  date: string;
  entries: HabitEntry[];
};
