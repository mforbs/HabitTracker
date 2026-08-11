import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography } from '../styles/theme';

const BAR_SPACING = 6; // bar height (2) + gap (4)

type NavbarProps = {
  title: string;
  isMenuOpen?: boolean;
  onMenuPress?: () => void;
  // when set, the left control animates into a back chevron instead of the
  // hamburger, and pressing it calls this instead of onMenuPress
  onBackPress?: () => void;
};

export default function Navbar({ title, isMenuOpen = false, onMenuPress, onBackPress }: NavbarProps) {
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(isMenuOpen ? 1 : 0)).current;
  const showBack = !!onBackPress;
  const backProgress = useRef(new Animated.Value(showBack ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: isMenuOpen ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [isMenuOpen, progress]);

  useEffect(() => {
    Animated.timing(backProgress, {
      toValue: showBack ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [showBack, backProgress]);

  const topBarStyle = {
    transform: [
      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, BAR_SPACING] }) },
      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) },
    ],
  };
  const middleBarStyle = {
    opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
  };
  const bottomBarStyle = {
    transform: [
      {
        translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -BAR_SPACING] }),
      },
      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-45deg'] }) },
    ],
  };

  const hamburgerGroupStyle = {
    opacity: backProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [
      { scale: backProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }) },
    ],
  };
  const chevronStyle = {
    opacity: backProgress,
    transform: [
      { scale: backProgress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
      {
        rotate: backProgress.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }),
      },
    ],
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <TouchableOpacity
          onPress={showBack ? onBackPress : onMenuPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.menuButton}
        >
          <Animated.View style={[styles.iconLayer, hamburgerGroupStyle]}>
            <Animated.View style={[styles.menuBar, topBarStyle]} />
            <Animated.View style={[styles.menuBar, middleBarStyle]} />
            <Animated.View style={[styles.menuBar, bottomBarStyle]} />
          </Animated.View>
          <Animated.View style={[styles.iconLayer, chevronStyle]}>
            <Ionicons name="chevron-back" size={22} color={colors.primary} />
          </Animated.View>
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.menuButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  content: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  menuButton: {
    width: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  menuBar: {
    width: 22,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.primary,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    ...typography.title,
  },
});
