import { FC } from 'react';
import { SvgProps } from 'react-native-svg';
import ComebackKid from '../../assets/achievements/comeback-kid.svg';
import EarlyBird from '../../assets/achievements/early-bird.svg';
import FreshStart from '../../assets/achievements/fresh-start.svg';
import HabitCollector from '../../assets/achievements/habit-collector.svg';
import HalloweenTreat from '../../assets/achievements/halloween-treat.svg';
import HolidayCheer from '../../assets/achievements/holiday-cheer.svg';
import NewYearsResolution from '../../assets/achievements/new-years-resolution.svg';
import NightOwl from '../../assets/achievements/night-owl.svg';
import PerfectDays1 from '../../assets/achievements/perfect-days-1.svg';
import PerfectDays100 from '../../assets/achievements/perfect-days-100.svg';
import PerfectDays30 from '../../assets/achievements/perfect-days-30.svg';
import PerfectDays365 from '../../assets/achievements/perfect-days-365.svg';
import PerfectDays7 from '../../assets/achievements/perfect-days-7.svg';
import PerfectFriday from '../../assets/achievements/perfect-friday.svg';
import PerfectMonday from '../../assets/achievements/perfect-monday.svg';
import PerfectSaturday from '../../assets/achievements/perfect-saturday.svg';
import PerfectStreak1 from '../../assets/achievements/perfect-streak-1.svg';
import PerfectStreak100 from '../../assets/achievements/perfect-streak-100.svg';
import PerfectStreak14 from '../../assets/achievements/perfect-streak-14.svg';
import PerfectStreak180 from '../../assets/achievements/perfect-streak-180.svg';
import PerfectStreak3 from '../../assets/achievements/perfect-streak-3.svg';
import PerfectStreak30 from '../../assets/achievements/perfect-streak-30.svg';
import PerfectStreak365 from '../../assets/achievements/perfect-streak-365.svg';
import PerfectStreak60 from '../../assets/achievements/perfect-streak-60.svg';
import PerfectStreak7 from '../../assets/achievements/perfect-streak-7.svg';
import PerfectSunday from '../../assets/achievements/perfect-sunday.svg';
import PerfectThursday from '../../assets/achievements/perfect-thursday.svg';
import PerfectTuesday from '../../assets/achievements/perfect-tuesday.svg';
import PerfectWednesday from '../../assets/achievements/perfect-wednesday.svg';
import PerfectYear from '../../assets/achievements/perfect-year.svg';
import SpookySeason from '../../assets/achievements/spooky-season.svg';
import Streak1 from '../../assets/achievements/streak-1.svg';
import Streak100 from '../../assets/achievements/streak-100.svg';
import Streak14 from '../../assets/achievements/streak-14.svg';
import Streak21 from '../../assets/achievements/streak-21.svg';
import Streak3 from '../../assets/achievements/streak-3.svg';
import Streak30 from '../../assets/achievements/streak-30.svg';
import Streak365 from '../../assets/achievements/streak-365.svg';
import Streak60 from '../../assets/achievements/streak-60.svg';
import Streak7 from '../../assets/achievements/streak-7.svg';
import SummerLovin from '../../assets/achievements/summer-lovin.svg';
import Total1 from '../../assets/achievements/total-1.svg';
import Total10 from '../../assets/achievements/total-10.svg';
import Total100 from '../../assets/achievements/total-100.svg';
import Total1000 from '../../assets/achievements/total-1000.svg';
import Total25 from '../../assets/achievements/total-25.svg';
import Total250 from '../../assets/achievements/total-250.svg';
import Total50 from '../../assets/achievements/total-50.svg';
import Total500 from '../../assets/achievements/total-500.svg';
import Total5000 from '../../assets/achievements/total-5000.svg';
import WeekendWarrior from '../../assets/achievements/weekend-warrior.svg';

export type BadgeMap = Record<string, FC<SvgProps>>;

// One hand-designed badge per achievement (see
// scripts/generate-achievement-badges.js) — a medal for habit streaks, a
// star for perfect-day streaks, a checkmark seal for total completions, a
// trophy for lifetime perfect days, and a bespoke icon for every "special"
// achievement. Higher tiers within a category get more ornamented (rings,
// rays, gems, a tiara) so harder milestones look more impressive.
export const ALL_BADGES: BadgeMap = {
  'streak-1': Streak1,
  'streak-3': Streak3,
  'streak-7': Streak7,
  'streak-14': Streak14,
  'streak-21': Streak21,
  'streak-30': Streak30,
  'streak-60': Streak60,
  'streak-100': Streak100,
  'streak-365': Streak365,
  'perfect-streak-1': PerfectStreak1,
  'perfect-streak-3': PerfectStreak3,
  'perfect-streak-7': PerfectStreak7,
  'perfect-streak-14': PerfectStreak14,
  'perfect-streak-30': PerfectStreak30,
  'perfect-streak-60': PerfectStreak60,
  'perfect-streak-100': PerfectStreak100,
  'perfect-streak-180': PerfectStreak180,
  'perfect-streak-365': PerfectStreak365,
  'total-1': Total1,
  'total-10': Total10,
  'total-25': Total25,
  'total-50': Total50,
  'total-100': Total100,
  'total-250': Total250,
  'total-500': Total500,
  'total-1000': Total1000,
  'total-5000': Total5000,
  'perfect-days-1': PerfectDays1,
  'perfect-days-7': PerfectDays7,
  'perfect-days-30': PerfectDays30,
  'perfect-days-100': PerfectDays100,
  'perfect-days-365': PerfectDays365,
  'perfect-monday': PerfectMonday,
  'perfect-tuesday': PerfectTuesday,
  'perfect-wednesday': PerfectWednesday,
  'perfect-thursday': PerfectThursday,
  'perfect-friday': PerfectFriday,
  'perfect-saturday': PerfectSaturday,
  'perfect-sunday': PerfectSunday,
  'weekend-warrior': WeekendWarrior,
  'fresh-start': FreshStart,
  'summer-lovin': SummerLovin,
  'spooky-season': SpookySeason,
  'holiday-cheer': HolidayCheer,
  'new-years-resolution': NewYearsResolution,
  'halloween-treat': HalloweenTreat,
  'early-bird': EarlyBird,
  'night-owl': NightOwl,
  'comeback-kid': ComebackKid,
  'habit-collector': HabitCollector,
  'perfect-year': PerfectYear,
};
