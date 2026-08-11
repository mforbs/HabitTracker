import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import CategoryBadgeIcon from './CategoryBadgeIcon';
import ConfirmModal from '../ConfirmModal';
import { Achievement } from '../../lib/habits/achievements';
import { colors, spacing, typography } from '../../styles/theme';

const ICON_SIZE = 34;
const MODAL_BADGE_SIZE = 110;

type AchievementRowProps = {
  achievements: Achievement[];
};

// A row of already-earned achievement badges for a given day — shown at the
// bottom of the home page's today view and the History day summary.
export default function AchievementRow({ achievements }: AchievementRowProps) {
  const [selected, setSelected] = useState<Achievement | null>(null);

  if (achievements.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {achievements.map((achievement) => (
        <Pressable key={achievement.id} onPress={() => setSelected(achievement)}>
          <CategoryBadgeIcon id={achievement.id} size={ICON_SIZE} unlocked />
        </Pressable>
      ))}

      <ConfirmModal visible={!!selected} title={selected?.title ?? ''} onConfirm={() => setSelected(null)}>
        <Text style={styles.modalMessage}>{selected?.description}</Text>
        {selected && (
          <View style={styles.modalBadgeWrapper}>
            <CategoryBadgeIcon id={selected.id} size={MODAL_BADGE_SIZE} unlocked />
          </View>
        )}
      </ConfirmModal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
  },
  content: {
    gap: spacing.sm,
    alignItems: 'center',
    paddingRight: spacing.lg,
  },
  modalMessage: {
    ...typography.body,
    fontSize: 14,
    color: colors.textMuted,
  },
  modalBadgeWrapper: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
});
