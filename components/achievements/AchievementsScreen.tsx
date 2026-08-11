import { useEffect, useState } from 'react';
import {
  GestureResponderHandlers,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import AchievementBadge from './AchievementBadge';
import SwipeHandle from '../SwipeHandle';
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS } from '../../lib/habits/achievements';
import { getUnlockedAchievements } from '../../lib/habits/achievementStorage';
import { colors, spacing, typography } from '../../styles/theme';

// same cap the home habit grid uses, so badges read as the same "size" of tile
const MAX_ITEM_WIDTH = 96;

type AchievementsScreenProps = {
  handlePanHandlers: GestureResponderHandlers;
};

export default function AchievementsScreen({ handlePanHandlers }: AchievementsScreenProps) {
  const { width } = useWindowDimensions();
  const [unlocked, setUnlocked] = useState<Record<string, string> | null>(null);
  // dev-only preview switch — lets us see every badge in full colour without
  // grinding out 52 unlock conditions by hand; never shown in production
  const [devShowAllUnlocked, setDevShowAllUnlocked] = useState(false);

  useEffect(() => {
    // just reads the persisted unlocked set — achievement checks themselves
    // run elsewhere (on habit completion), not here
    getUnlockedAchievements().then(setUnlocked);
  }, []);

  const unlockedCount = unlocked ? Object.keys(unlocked).length : 0;

  const containerWidth = width - spacing.lg * 2;
  const columns = Math.max(1, Math.floor(containerWidth / MAX_ITEM_WIDTH));
  const itemWidth = containerWidth / columns;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Achievements</Text>
        {unlocked && (
          <Text style={styles.countText}>
            {unlockedCount} / {ACHIEVEMENTS.length}
          </Text>
        )}
      </View>

      {__DEV__ && (
        <View style={styles.devRow}>
          <Text style={styles.devLabel}>Dev: show all in full colour</Text>
          <Switch value={devShowAllUnlocked} onValueChange={setDevShowAllUnlocked} />
        </View>
      )}

      {unlocked && (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {ACHIEVEMENT_CATEGORIES.map(({ key, label }) => {
            const categoryAchievements = ACHIEVEMENTS.filter((a) => a.category === key);
            return (
              <View key={key} style={styles.section}>
                <Text style={styles.sectionTitle}>{label}</Text>
                <View style={styles.grid}>
                  {categoryAchievements.map((achievement) => (
                    <AchievementBadge
                      key={achievement.id}
                      achievement={achievement}
                      unlocked={devShowAllUnlocked || !!unlocked[achievement.id]}
                      width={itemWidth}
                    />
                  ))}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      <SwipeHandle panHandlers={handlePanHandlers} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: spacing.lg,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  title: {
    ...typography.title,
    fontSize: 22,
    color: colors.text,
  },
  countText: {
    ...typography.body,
    fontSize: 13,
    color: colors.textMuted,
  },
  devRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  devLabel: {
    ...typography.body,
    fontSize: 12,
    color: colors.textMuted,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.title,
    fontSize: 15,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
