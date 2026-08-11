import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet } from 'react-native';
import { lightenColor } from '../../lib/habits/palette';
import { Habit } from '../../lib/habits/types';
import { colors } from '../../styles/theme';

export const CORNER_RADIUS = 16;
const SELECTED_SCALE = 1.12;
const PULSE_SCALE = 1.22;

export type CornerRadii = {
  topLeft: number;
  topRight: number;
  bottomLeft: number;
  bottomRight: number;
};

type HabitSquareProps = {
  habit: Habit;
  completed: boolean;
  selected: boolean;
  size: number;
  cornerRadii: CornerRadii;
  onPress: () => void;
};

export default function HabitSquare({
  habit,
  completed,
  selected,
  size,
  cornerRadii,
  onPress,
}: HabitSquareProps) {
  const selectProgress = useRef(new Animated.Value(selected ? 1 : 0)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const prevCompleted = useRef(completed);

  useEffect(() => {
    Animated.spring(selectProgress, {
      toValue: selected ? 1 : 0,
      friction: 6,
      tension: 80,
      useNativeDriver: false,
    }).start();
  }, [selected, selectProgress]);

  useEffect(() => {
    if (prevCompleted.current !== completed) {
      prevCompleted.current = completed;
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: PULSE_SCALE,
          duration: 90,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 150,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [completed, pulseScale]);

  // extrapolateLeft 'clamp' stops a spring's settle-back overshoot from ever
  // dipping the scale below the original size; extrapolateRight stays
  // 'extend' so the grow-in overshoot (the satisfying "pop") is untouched.
  const scale = selectProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, SELECTED_SCALE],
    extrapolateLeft: 'clamp',
  });
  const clampedPulseScale = pulseScale.interpolate({
    inputRange: [1, PULSE_SCALE],
    outputRange: [1, PULSE_SCALE],
    extrapolateLeft: 'clamp',
  });
  const borderWidth = selected ? 3 : 0;

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          backgroundColor: completed ? habit.color : lightenColor(habit.color, 0.65),
          borderColor: colors.text,
          borderWidth,
          borderTopLeftRadius: selected ? CORNER_RADIUS : cornerRadii.topLeft,
          borderTopRightRadius: selected ? CORNER_RADIUS : cornerRadii.topRight,
          borderBottomLeftRadius: selected ? CORNER_RADIUS : cornerRadii.bottomLeft,
          borderBottomRightRadius: selected ? CORNER_RADIUS : cornerRadii.bottomRight,
          transform: [{ scale: Animated.multiply(scale, clampedPulseScale) }],
          zIndex: selected ? 10 : 0,
          elevation: selected ? 10 : 0,
        },
      ]}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={onPress} />
    </Animated.View>
  );
}
