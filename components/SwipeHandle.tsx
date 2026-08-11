import { GestureResponderHandlers, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '../styles/theme';

type SwipeHandleProps = {
  panHandlers: GestureResponderHandlers;
};

// The swipe-up-to-close handle bar shown at the bottom of every full-screen
// panel (Habits, History, Statistics, Achievements).
export default function SwipeHandle({ panHandlers }: SwipeHandleProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.handleArea, { paddingBottom: spacing.sm + insets.bottom }]} {...panHandlers}>
      <View style={styles.handleBar} />
    </View>
  );
}

const styles = StyleSheet.create({
  handleArea: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  handleBar: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
});
