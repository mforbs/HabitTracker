import { useRef, useState } from 'react';
import { Animated, GestureResponderHandlers, PanResponder } from 'react-native';

const CLOSE_DRAG_THRESHOLD = 80;
const CLOSE_VELOCITY_THRESHOLD = 0.5;
const ANIMATION_DURATION = 300;
const SNAP_BACK_DURATION = 200;

// Shared open/close mechanics for the full-screen panels (Habits, History,
// Statistics) that slide down from under the navbar and dismiss with a
// swipe-up gesture, so every page enters/exits the same way.
export function useSlideDownScreen(height: number) {
  const [isOpen, setIsOpen] = useState(false);
  // Flips the instant open()/close() is called, unlike `isOpen` which stays
  // true until the close animation finishes (so content doesn't unmount
  // mid-slide). The navbar's back-chevron uses this so it animates back to
  // the hamburger in sync with the slide-up instead of waiting for it to finish.
  const [isActive, setIsActive] = useState(false);
  const translateY = useRef(new Animated.Value(-height)).current;

  function open() {
    setIsOpen(true);
    setIsActive(true);
    Animated.timing(translateY, {
      toValue: 0,
      duration: ANIMATION_DURATION,
      useNativeDriver: true,
    }).start();
  }

  function close() {
    setIsActive(false);
    Animated.timing(translateY, {
      toValue: -height,
      duration: ANIMATION_DURATION,
      useNativeDriver: true,
    }).start(() => setIsOpen(false));
  }

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 5,
      onPanResponderMove: (_, gesture) => {
        const next = Math.min(0, Math.max(-height, gesture.dy));
        translateY.setValue(next);
      },
      onPanResponderRelease: (_, gesture) => {
        const shouldClose =
          gesture.dy < -CLOSE_DRAG_THRESHOLD || gesture.vy < -CLOSE_VELOCITY_THRESHOLD;
        if (shouldClose) {
          close();
        } else {
          Animated.timing(translateY, {
            toValue: 0,
            duration: SNAP_BACK_DURATION,
            useNativeDriver: true,
          }).start();
        }
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ).current;

  return {
    isOpen,
    isActive,
    translateY,
    open,
    close,
    panHandlers: panResponder.panHandlers as GestureResponderHandlers,
  };
}
