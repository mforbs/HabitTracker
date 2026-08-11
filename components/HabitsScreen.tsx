import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  GestureResponderHandlers,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ConfirmModal from './ConfirmModal';
import HabitForm from './habit-form/HabitForm';
import HabitSummaryRow from './HabitSummaryRow';
import SwipeHandle from './SwipeHandle';
import { archiveHabit, getActiveHabits } from '../lib/habits/storage';
import { Habit, MAX_HABITS } from '../lib/habits/types';
import { colors, spacing, typography } from '../styles/theme';

type HabitsScreenProps = {
  handlePanHandlers: GestureResponderHandlers;
  // lets the (separately-mounted) home screen know it needs to reload
  onHabitsChanged?: () => void;
};

type Mode = 'list' | 'add' | 'edit';

export default function HabitsScreen({ handlePanHandlers, onHabitsChanged }: HabitsScreenProps) {
  const [mode, setMode] = useState<Mode>('list');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);

  useEffect(() => {
    loadHabits();
  }, []);

  async function loadHabits() {
    const list = await getActiveHabits();
    setHabits(list);
  }

  const atLimit = habits.length >= MAX_HABITS;

  function openAddForm() {
    setEditingHabit(null);
    setMode('add');
  }

  function openEditForm(habit: Habit) {
    setEditingHabit(habit);
    setMode('edit');
  }

  async function handleFormSaved() {
    await loadHabits();
    setMode('list');
    onHabitsChanged?.();
  }

  async function handleDelete(habitId: string) {
    await archiveHabit(habitId);
    await loadHabits();
    onHabitsChanged?.();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) {
      return;
    }
    await handleDelete(deleteTarget.id);
    setDeleteTarget(null);
  }

  return (
    <View style={styles.container}>
      {mode === 'list' ? (
        <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={[styles.title, styles.headerTitle]}>Habits</Text>
            {!atLimit && (
              <Pressable onPress={openAddForm} style={styles.addIcon} hitSlop={8}>
                <Ionicons name="add" size={30} color={colors.text} />
              </Pressable>
            )}
          </View>

          {habits.length === 0 && (
            <Text style={styles.emptyText}>No habits yet. Tap + to add up to {MAX_HABITS}.</Text>
          )}

          {habits.map((habit) => (
            <View key={habit.id} style={styles.habitRow}>
              <Pressable style={styles.habitRowMain} onPress={() => openEditForm(habit)}>
                <HabitSummaryRow habit={habit} />
              </Pressable>
              <Pressable
                onPress={() => setDeleteTarget(habit)}
                style={styles.removeIcon}
                hitSlop={8}
              >
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </Pressable>
            </View>
          ))}

          {atLimit && (
            <Text style={styles.limitText}>
              You've reached the {MAX_HABITS} habit limit. Remove one to add another.
            </Text>
          )}
        </ScrollView>
      ) : (
        <HabitForm
          mode={mode}
          habit={editingHabit}
          existingColors={habits.map((h) => h.color)}
          onCancel={() => setMode('list')}
          onSaved={handleFormSaved}
        />
      )}

      <SwipeHandle panHandlers={handlePanHandlers} />

      <ConfirmModal
        visible={!!deleteTarget}
        title="Delete habit?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        <Text style={styles.deleteMessage}>
          Are you sure you want to delete "{deleteTarget?.name}"? This can't be undone.
        </Text>
      </ConfirmModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.text,
    fontSize: 22,
    marginBottom: spacing.md,
  },
  headerTitle: {
    marginBottom: 0,
  },
  addIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  habitRowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  removeIcon: {
    paddingHorizontal: spacing.xs,
  },
  limitText: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  deleteMessage: {
    ...typography.body,
    fontSize: 14,
    color: colors.textMuted,
  },
});
