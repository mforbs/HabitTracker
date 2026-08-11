import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FormTextInput from './FormTextInput';
import { formStyles } from './formStyles';
import HabitSchedule from './HabitSchedule';
import { addHabit, updateHabit } from '../../lib/habits/storage';
import { DayOfWeek, Habit, MAX_DESCRIPTION_LENGTH, MAX_NAME_LENGTH } from '../../lib/habits/types';
import { HABIT_COLOR_PALETTE, nextAvailableColor } from '../../lib/habits/palette';
import { colors, spacing, typography } from '../../styles/theme';

type HabitFormProps = {
  mode: 'add' | 'edit';
  habit: Habit | null;
  existingColors: string[];
  onCancel: () => void;
  onSaved: () => void;
};

export default function HabitForm({ mode, habit, existingColors, onCancel, onSaved }: HabitFormProps) {
  const [name, setName] = useState(habit?.name ?? '');
  const [description, setDescription] = useState(habit?.description ?? '');
  const [color, setColor] = useState(habit?.color ?? nextAvailableColor(existingColors));
  const [scheduleEnabled, setScheduleEnabled] = useState(habit?.scheduleEnabled ?? false);
  const [schedule, setSchedule] = useState<Partial<Record<DayOfWeek, string>>>(
    habit?.schedule ?? {}
  );

  const canSave = name.trim().length > 0;

  function setDayNote(day: DayOfWeek, text: string) {
    setSchedule((prev) => ({ ...prev, [day]: text }));
  }

  async function handleSave() {
    if (!canSave) {
      return;
    }
    const fields = {
      name: name.trim(),
      color,
      description: description.trim() || undefined,
      scheduleEnabled,
      schedule: scheduleEnabled ? schedule : undefined,
    };
    if (mode === 'edit' && habit) {
      await updateHabit(habit.id, fields);
    } else {
      await addHabit(fields);
    }
    onSaved();
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable onPress={onCancel} style={styles.backIcon} hitSlop={8}>
              <Ionicons name="chevron-back" size={24} color={colors.text} />
            </Pressable>
            <Text style={[styles.title, styles.headerTitle]}>
              {mode === 'edit' ? 'Edit Habit' : 'New Habit'}
            </Text>
          </View>
          <Pressable
            onPress={handleSave}
            disabled={!canSave}
            style={[styles.saveIcon, !canSave && styles.saveIconDisabled]}
            hitSlop={8}
          >
            <Ionicons name="save" size={24} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.form}>
          <Text style={formStyles.label}>Name</Text>
          <FormTextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Drink water"
            maxLength={MAX_NAME_LENGTH}
          />

          <Text style={formStyles.label}>Description (optional)</Text>
          <FormTextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            placeholder="Add a few details about this habit"
            multiline
            numberOfLines={3}
            maxLength={MAX_DESCRIPTION_LENGTH}
          />

          <Text style={formStyles.label}>Color</Text>
          <View style={styles.colorRow}>
            {HABIT_COLOR_PALETTE.map((swatch) => (
              <Pressable
                key={swatch}
                onPress={() => setColor(swatch)}
                style={[
                  styles.swatch,
                  { backgroundColor: swatch },
                  swatch === color && styles.swatchSelected,
                ]}
              />
            ))}
          </View>

          <HabitSchedule
            enabled={scheduleEnabled}
            onToggle={setScheduleEnabled}
            schedule={schedule}
            onChangeDay={setDayNote}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: spacing.xs,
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
  saveIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  saveIconDisabled: {
    opacity: 0.4,
  },
  form: {
    marginTop: spacing.sm,
  },
  descriptionInput: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 6,
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: colors.text,
  },
});
