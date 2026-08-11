import { DayOfWeek, MAX_HABITS } from './types';

export type AchievementCategory = 'streaks' | 'perfectStreaks' | 'totals' | 'perfectDays' | 'special';

export const ACHIEVEMENT_CATEGORIES: { key: AchievementCategory; label: string }[] = [
  { key: 'streaks', label: 'Habit Streaks' },
  { key: 'perfectStreaks', label: 'Perfect Day Streaks' },
  { key: 'totals', label: 'Total Completions' },
  { key: 'perfectDays', label: 'Perfect Days' },
  { key: 'special', label: 'Special' },
];

// Everything an achievement's `check` might need, computed once per
// evaluation pass (see lib/habits/achievementStorage.ts) rather than
// per-achievement, since most of it comes from the same full-history scan.
export type AchievementContext = {
  totalCompletions: number;
  perfectDaysTotal: number;
  bestPerfectStreak: number;
  bestHabitStreak: number;
  perfectDaysOfWeek: Set<DayOfWeek>;
  weekendWarrior: boolean;
  perfectMonths: Set<string>; // 'YYYY-MM' for calendar months that were fully perfect
  hasJan1Completion: boolean;
  hasOct31Completion: boolean;
  hasEarlyBird: boolean;
  hasNightOwl: boolean;
  hasComeback: boolean;
  activeHabitCount: number;
  hasPerfectYear: boolean;
};

export type Achievement = {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  check: (ctx: AchievementContext) => boolean;
};

const DAY_LABELS: Record<DayOfWeek, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

function hasPerfectMonth(ctx: AchievementContext, monthNumber: number): boolean {
  for (const yearMonth of ctx.perfectMonths) {
    if (Number(yearMonth.split('-')[1]) === monthNumber) {
      return true;
    }
  }
  return false;
}

const HABIT_STREAK_MILESTONES = [
  { days: 1, id: 'streak-1', title: 'First Day' },
  { days: 3, id: 'streak-3', title: 'Getting Started' },
  { days: 7, id: 'streak-7', title: 'One Week Strong' },
  { days: 14, id: 'streak-14', title: 'Two Week Streak' },
  { days: 21, id: 'streak-21', title: 'Habit Forming' },
  { days: 30, id: 'streak-30', title: '30 Day Club' },
  { days: 60, id: 'streak-60', title: 'Two Months Strong' },
  { days: 100, id: 'streak-100', title: 'Century Streak' },
  { days: 365, id: 'streak-365', title: 'Full Year' },
];

const PERFECT_STREAK_MILESTONES = [
  { days: 1, id: 'perfect-streak-1', title: 'Perfect Start' },
  { days: 3, id: 'perfect-streak-3', title: 'Triple Perfect' },
  { days: 7, id: 'perfect-streak-7', title: 'Perfect Week' },
  { days: 14, id: 'perfect-streak-14', title: 'Perfect Fortnight' },
  { days: 30, id: 'perfect-streak-30', title: 'Perfect Month Streak' },
  { days: 60, id: 'perfect-streak-60', title: 'Two Perfect Months' },
  { days: 100, id: 'perfect-streak-100', title: 'Triple-Digit Perfection' },
  { days: 180, id: 'perfect-streak-180', title: 'Half-Year Hero' },
  { days: 365, id: 'perfect-streak-365', title: 'Flawless Year' },
];

const TOTAL_MILESTONES = [
  { count: 1, id: 'total-1', title: 'First Step' },
  { count: 10, id: 'total-10', title: 'Getting Into It' },
  { count: 25, id: 'total-25', title: 'Quarter Century' },
  { count: 50, id: 'total-50', title: 'Half Century' },
  { count: 100, id: 'total-100', title: 'Centurion' },
  { count: 250, id: 'total-250', title: 'Dedicated' },
  { count: 500, id: 'total-500', title: 'Habit Machine' },
  { count: 1000, id: 'total-1000', title: 'Unstoppable' },
  { count: 5000, id: 'total-5000', title: 'Immortal' },
];

const PERFECT_DAY_MILESTONES = [
  { count: 1, id: 'perfect-days-1', title: 'First Perfect Day' },
  { count: 7, id: 'perfect-days-7', title: 'Seven Perfect Days' },
  { count: 30, id: 'perfect-days-30', title: 'Thirty Perfect Days' },
  { count: 100, id: 'perfect-days-100', title: 'Century Of Perfection' },
  { count: 365, id: 'perfect-days-365', title: '365 Perfect Days' },
];

const DAY_OF_WEEK_ACHIEVEMENTS: { day: DayOfWeek; id: string; title: string }[] = [
  { day: 'mon', id: 'perfect-monday', title: 'Lazy Mondays' },
  { day: 'tue', id: 'perfect-tuesday', title: 'Terrific Tuesday' },
  { day: 'wed', id: 'perfect-wednesday', title: 'Hump Day Hero' },
  { day: 'thu', id: 'perfect-thursday', title: 'Thankful Thursday' },
  { day: 'fri', id: 'perfect-friday', title: 'TGIF' },
  { day: 'sat', id: 'perfect-saturday', title: 'Saturday Sorted' },
  { day: 'sun', id: 'perfect-sunday', title: 'Sunday Funday' },
];

export const ACHIEVEMENTS: Achievement[] = [
  ...HABIT_STREAK_MILESTONES.map(
    ({ days, id, title }): Achievement => ({
      id,
      category: 'streaks',
      title,
      description: `Complete a single habit ${days} day${days === 1 ? '' : 's'} in a row.`,
      check: (ctx) => ctx.bestHabitStreak >= days,
    })
  ),
  ...PERFECT_STREAK_MILESTONES.map(
    ({ days, id, title }): Achievement => ({
      id,
      category: 'perfectStreaks',
      title,
      description: `Complete every habit ${days} day${days === 1 ? '' : 's'} in a row.`,
      check: (ctx) => ctx.bestPerfectStreak >= days,
    })
  ),
  ...TOTAL_MILESTONES.map(
    ({ count, id, title }): Achievement => ({
      id,
      category: 'totals',
      title,
      description: `Complete habits ${count} times in total.`,
      check: (ctx) => ctx.totalCompletions >= count,
    })
  ),
  ...PERFECT_DAY_MILESTONES.map(
    ({ count, id, title }): Achievement => ({
      id,
      category: 'perfectDays',
      title,
      description: `Have ${count} fully-completed day${count === 1 ? '' : 's'}, total.`,
      check: (ctx) => ctx.perfectDaysTotal >= count,
    })
  ),
  ...DAY_OF_WEEK_ACHIEVEMENTS.map(
    ({ day, id, title }): Achievement => ({
      id,
      category: 'special',
      title,
      description: `Have a perfect ${DAY_LABELS[day]} — every habit completed.`,
      check: (ctx) => ctx.perfectDaysOfWeek.has(day),
    })
  ),
  {
    id: 'weekend-warrior',
    category: 'special',
    title: 'Weekend Warrior',
    description: 'Have a perfect Saturday and Sunday in the same weekend.',
    check: (ctx) => ctx.weekendWarrior,
  },
  {
    id: 'fresh-start',
    category: 'special',
    title: 'Fresh Start',
    description: 'Complete every habit, every day of January.',
    check: (ctx) => hasPerfectMonth(ctx, 1),
  },
  {
    id: 'summer-lovin',
    category: 'special',
    title: "Summer Lovin'",
    description: 'Complete every habit, every day of July.',
    check: (ctx) => hasPerfectMonth(ctx, 7),
  },
  {
    id: 'spooky-season',
    category: 'special',
    title: 'Spooky Season',
    description: 'Complete every habit, every day of October.',
    check: (ctx) => hasPerfectMonth(ctx, 10),
  },
  {
    id: 'holiday-cheer',
    category: 'special',
    title: 'Holiday Cheer',
    description: 'Complete every habit, every day of December.',
    check: (ctx) => hasPerfectMonth(ctx, 12),
  },
  {
    id: 'new-years-resolution',
    category: 'special',
    title: "New Year's Resolution",
    description: 'Complete a habit on January 1st.',
    check: (ctx) => ctx.hasJan1Completion,
  },
  {
    id: 'halloween-treat',
    category: 'special',
    title: 'Halloween Treat',
    description: 'Complete a habit on October 31st.',
    check: (ctx) => ctx.hasOct31Completion,
  },
  {
    id: 'early-bird',
    category: 'special',
    title: 'Early Bird',
    description: 'Complete a habit before 7am.',
    check: (ctx) => ctx.hasEarlyBird,
  },
  {
    id: 'night-owl',
    category: 'special',
    title: 'Night Owl',
    description: 'Complete a habit after 10pm.',
    check: (ctx) => ctx.hasNightOwl,
  },
  {
    id: 'comeback-kid',
    category: 'special',
    title: 'Comeback Kid',
    description: 'Complete a habit after a week away.',
    check: (ctx) => ctx.hasComeback,
  },
  {
    id: 'habit-collector',
    category: 'special',
    title: 'Habit Collector',
    description: `Track ${MAX_HABITS} habits at once.`,
    check: (ctx) => ctx.activeHabitCount >= MAX_HABITS,
  },
  {
    id: 'perfect-year',
    category: 'special',
    title: 'Perfect Year',
    description: 'Complete every habit, every day of a full calendar year.',
    check: (ctx) => ctx.hasPerfectYear,
  },
];
