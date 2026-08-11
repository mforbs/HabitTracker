import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import CategoryBadgeIcon from "./CategoryBadgeIcon";
import ConfirmModal from "../ConfirmModal";
import { Achievement } from "../../lib/habits/achievements";
import { colors, spacing, typography } from "../../styles/theme";

const CIRCLE_SIZE = 56;
const MODAL_BADGE_SIZE = 110;

type AchievementBadgeProps = {
  achievement: Achievement;
  unlocked: boolean;
  width: number;
};

export default function AchievementBadge({
  achievement,
  unlocked,
  width,
}: AchievementBadgeProps) {
  const [infoVisible, setInfoVisible] = useState(false);

  return (
    <Pressable
      style={[styles.container, { width }]}
      onPress={() => setInfoVisible(true)}
    >
      <CategoryBadgeIcon
        id={achievement.id}
        size={CIRCLE_SIZE}
        unlocked={unlocked}
      />
      <Text
        style={[
          styles.label,
          unlocked ? styles.labelUnlocked : styles.labelLocked,
        ]}
        numberOfLines={2}
      >
        {achievement.title}
      </Text>

      <ConfirmModal
        visible={infoVisible}
        title={achievement.title}
        onConfirm={() => setInfoVisible(false)}
      >
        <Text style={styles.modalMessage}>{achievement.description}</Text>
        <View style={styles.modalBadgeWrapper}>
          <CategoryBadgeIcon
            id={achievement.id}
            size={MODAL_BADGE_SIZE}
            unlocked={unlocked}
          />
        </View>
        <Text style={styles.modalMessage}>
          {!unlocked && "\n\nNot yet unlocked."}
        </Text>
      </ConfirmModal>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: spacing.md,
  },
  label: {
    ...typography.body,
    fontSize: 11,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  labelLocked: {
    color: colors.textMuted,
  },
  labelUnlocked: {
    color: colors.text,
  },
  modalMessage: {
    ...typography.body,
    fontSize: 14,
    color: colors.textMuted,
  },
  modalBadgeWrapper: {
    alignItems: "center",
    marginTop: spacing.lg,
  },
});
