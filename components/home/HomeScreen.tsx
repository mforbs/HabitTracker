import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AchievementUnlockedModal from '../achievements/AchievementUnlockedModal';
import Confetti from '../Confetti';
import HabitDetails from './HabitDetails';
import HabitGrid from './HabitGrid';
import { Achievement } from '../../lib/habits/achievements';
import {
  evaluateAchievements,
  getAchievementsByIds,
  getAchievementsUnlockedOnDate,
} from '../../lib/habits/achievementStorage';
import { messageForDate } from '../../lib/habits/messages';
import { useHabitSounds } from '../../lib/sounds';
import {
  dayOfWeekFor,
  formatDisplayDate,
  getActiveHabits,
  getAllHabitsStreak,
  getDayRecord,
  getStreak,
  setHabitEntry,
  todayDateString,
} from '../../lib/habits/storage';
import { Habit } from '../../lib/habits/types';
import { colors, spacing } from '../../styles/theme';

type HomeScreenProps = {
  // bumped by the parent whenever habits are added/edited/removed elsewhere,
  // since this screen stays mounted and has no other way to find out
  refreshKey?: number;
};

export default function HomeScreen({ refreshKey }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const { playComplete, playFanfare } = useHabitSounds();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [streak, setStreak] = useState<number | null>(null);
  const [allStreak, setAllStreak] = useState<number | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [todayAchievements, setTodayAchievements] = useState<Achievement[]>([]);
  const [unlockQueue, setUnlockQueue] = useState<Achievement[]>([]);
  const [unlockIndex, setUnlockIndex] = useState(0);
  // tracks which calendar day is currently loaded, so we can tell a stale
  // in-memory "today" apart from the real one when the app resumes
  const loadedDateRef = useRef<string | null>(null);

  useEffect(() => {
    loadHome();
  }, [refreshKey]);

  useEffect(() => {
    // the app can sit open (or just backgrounded) across midnight without
    // ever remounting, so re-check the date whenever it comes back to the
    // foreground and reload if a new day has started
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && todayDateString() !== loadedDateRef.current) {
        setSelectedHabitId(null);
        loadHome();
      }
    });
    return () => subscription.remove();
  }, []);

  async function loadHome() {
    loadedDateRef.current = todayDateString();
    const [habitList, todayRecord] = await Promise.all([
      getActiveHabits(),
      getDayRecord(todayDateString()),
    ]);
    setHabits(habitList);
    setCompletedIds(
      new Set(todayRecord.entries.filter((e) => e.completed).map((e) => e.habitId))
    );
    setAllStreak(await getAllHabitsStreak(habitList.map((h) => h.id)));
    setTodayAchievements(await getAchievementsUnlockedOnDate(todayDateString()));
  }

  async function handlePressHabit(habit: Habit) {
    if (selectedHabitId !== habit.id) {
      setSelectedHabitId(habit.id);
      setStreak(null);
      setStreak(await getStreak(habit.id));
      return;
    }

    const isCompleted = completedIds.has(habit.id);
    const willBeCompleted = !isCompleted;
    await setHabitEntry(todayDateString(), habit.id, { completed: willBeCompleted });

    const nextCompletedIds = new Set(completedIds);
    if (willBeCompleted) {
      nextCompletedIds.add(habit.id);
    } else {
      nextCompletedIds.delete(habit.id);
    }
    setCompletedIds(nextCompletedIds);

    setStreak(await getStreak(habit.id));
    setAllStreak(await getAllHabitsStreak(habits.map((h) => h.id)));

    if (willBeCompleted) {
      const allCompletedNow = habits.length > 0 && nextCompletedIds.size === habits.length;
      if (allCompletedNow) {
        playFanfare();
        setConfettiTrigger((t) => t + 1);
      } else {
        playComplete();
      }
    }

    // resync achievements either way: completing can unlock new ones, and
    // unticking can revoke ones that no longer hold — the Achievements
    // screen just reads the persisted result, it never recalculates on its own
    const { unlocked: newlyUnlockedIds, revoked } = await evaluateAchievements();
    if (newlyUnlockedIds.length > 0 || revoked.length > 0) {
      setTodayAchievements(await getAchievementsUnlockedOnDate(todayDateString()));
    }
    if (newlyUnlockedIds.length > 0) {
      setUnlockQueue(getAchievementsByIds(newlyUnlockedIds));
      setUnlockIndex(0);
    }
  }

  function handleUnlockNext() {
    if (unlockIndex + 1 < unlockQueue.length) {
      setUnlockIndex((i) => i + 1);
    } else {
      setUnlockQueue([]);
      setUnlockIndex(0);
    }
  }

  function handleDeselect() {
    if (selectedHabitId !== null) {
      setSelectedHabitId(null);
    }
  }

  const selectedHabit = habits.find((h) => h.id === selectedHabitId) ?? null;
  const todayNote = selectedHabit?.scheduleEnabled
    ? selectedHabit.schedule?.[dayOfWeekFor(new Date())]
    : undefined;

  const detailsProps = selectedHabit
    ? {
        title: selectedHabit.name,
        color: selectedHabit.color,
        description: selectedHabit.description,
        note: todayNote,
        streak,
      }
    : {
        title: formatDisplayDate(new Date()),
        description: messageForDate(todayDateString()),
        streak: allStreak,
        allCompleted: habits.length > 0 && completedIds.size === habits.length,
        achievements: todayAchievements,
      };

  return (
    <Pressable
      style={[styles.container, { paddingBottom: spacing.xl + insets.bottom }]}
      onPress={handleDeselect}
    >
      <View style={styles.gridWrapper}>
        <HabitGrid
          habits={habits}
          completedIds={completedIds}
          selectedHabitId={selectedHabitId}
          onPressHabit={handlePressHabit}
        />
      </View>

      <HabitDetails {...detailsProps} />

      <Confetti trigger={confettiTrigger} />

      {unlockQueue.length > 0 && (
        <AchievementUnlockedModal
          achievement={unlockQueue[unlockIndex]}
          index={unlockIndex}
          total={unlockQueue.length}
          onNext={handleUnlockNext}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  gridWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
