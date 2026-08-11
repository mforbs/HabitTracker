import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import CategoryBadgeIcon from './CategoryBadgeIcon';
import { Achievement } from '../../lib/habits/achievements';
import { colors, spacing, typography } from '../../styles/theme';

const BADGE_SIZE = 96;

type AchievementUnlockedModalProps = {
  achievement: Achievement;
  index: number;
  total: number;
  onNext: () => void;
};

export default function AchievementUnlockedModal({
  achievement,
  index,
  total,
  onNext,
}: AchievementUnlockedModalProps) {
  const isLast = index === total - 1;

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onNext}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {total > 1 && (
            <Text style={styles.progress}>
              {index + 1} of {total}
            </Text>
          )}
          <Text style={styles.eyebrow}>Achievement Unlocked!</Text>
          <View style={styles.badgeWrapper}>
            <CategoryBadgeIcon id={achievement.id} size={BADGE_SIZE} unlocked />
          </View>
          <Text style={styles.title}>{achievement.title}</Text>
          <Text style={styles.description}>{achievement.description}</Text>
          <Pressable style={styles.button} onPress={onNext} hitSlop={8}>
            <Text style={styles.buttonText}>{isLast ? 'Nice!' : 'Next'}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  progress: {
    ...typography.body,
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  eyebrow: {
    ...typography.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  badgeWrapper: {
    marginVertical: spacing.lg,
  },
  title: {
    ...typography.title,
    fontSize: 22,
    color: colors.text,
    textAlign: 'center',
  },
  description: {
    ...typography.body,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  button: {
    alignSelf: 'flex-end',
    marginTop: spacing.xl,
  },
  buttonText: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
});
