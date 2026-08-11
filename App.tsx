import {
  NotoSerif_400Regular,
  NotoSerif_500Medium,
  NotoSerif_600SemiBold,
  NotoSerif_700Bold,
  useFonts,
} from '@expo-google-fonts/noto-serif';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AchievementsScreen from './components/achievements/AchievementsScreen';
import HabitsScreen from './components/HabitsScreen';
import HistoryScreen from './components/history/HistoryScreen';
import HomeScreen from './components/home/HomeScreen';
import Navbar from './components/Navbar';
import SideMenu from './components/SideMenu';
import StatisticsScreen from './components/StatisticsScreen';
import { useSlideDownScreen } from './lib/useSlideDownScreen';
import { colors } from './styles/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    NotoSerif_400Regular,
    NotoSerif_500Medium,
    NotoSerif_600SemiBold,
    NotoSerif_700Bold,
  });

  const { width, height } = useWindowDimensions();
  const menuWidth = width * (2 / 3);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuProgress = useRef(new Animated.Value(0)).current;

  // HomeScreen stays mounted the whole time (it's the persistent base view),
  // so it has no way to know habits changed in the Habits screen unless told —
  // bumping this tells it to reload.
  const [habitsVersion, setHabitsVersion] = useState(0);
  const handleHabitsChanged = () => setHabitsVersion((v) => v + 1);

  const habitsScreen = useSlideDownScreen(height);
  const statsScreen = useSlideDownScreen(height);
  const historyScreen = useSlideDownScreen(height);
  const achievementsScreen = useSlideDownScreen(height);

  const toggleMenu = () => {
    const next = !menuOpen;
    setMenuOpen(next);
    Animated.timing(menuProgress, {
      toValue: next ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const screens = {
    Habits: habitsScreen,
    Statistics: statsScreen,
    History: historyScreen,
    Achievements: achievementsScreen,
  };

  const handleSelectMenuItem = (item: string) => {
    if (menuOpen) {
      toggleMenu();
    }
    const target = screens[item as keyof typeof screens];
    if (!target || target.isActive) {
      return;
    }
    Object.values(screens).forEach((screen) => {
      if (screen.isActive) {
        screen.close();
      }
    });
    target.open();
  };

  const activeScreen = Object.values(screens).find((screen) => screen.isActive);
  const onBackPress = activeScreen?.close;

  if (!fontsLoaded) {
    return null;
  }

  const menuTranslateX = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-menuWidth, 0],
  });
  const contentTranslateX = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, menuWidth],
  });

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <Navbar
          title="Generational"
          isMenuOpen={menuOpen}
          onMenuPress={toggleMenu}
          onBackPress={onBackPress}
        />

        <View style={styles.body}>
          <Animated.View
            style={[
              styles.menu,
              { width: menuWidth, transform: [{ translateX: menuTranslateX }] },
            ]}
          >
            <SideMenu onPressItem={handleSelectMenuItem} />
          </Animated.View>

          <Animated.View
            style={[styles.content, { transform: [{ translateX: contentTranslateX }] }]}
          >
            <View style={styles.bodyInner}>
              <HomeScreen refreshKey={habitsVersion} />
            </View>

            {menuOpen && <Pressable style={StyleSheet.absoluteFill} onPress={toggleMenu} />}
          </Animated.View>

          {habitsScreen.isOpen && (
            <Animated.View
              style={[styles.screenLayer, { transform: [{ translateY: habitsScreen.translateY }] }]}
            >
              <HabitsScreen
                handlePanHandlers={habitsScreen.panHandlers}
                onHabitsChanged={handleHabitsChanged}
              />
            </Animated.View>
          )}

          {statsScreen.isOpen && (
            <Animated.View
              style={[styles.screenLayer, { transform: [{ translateY: statsScreen.translateY }] }]}
            >
              <StatisticsScreen handlePanHandlers={statsScreen.panHandlers} />
            </Animated.View>
          )}

          {historyScreen.isOpen && (
            <Animated.View
              style={[styles.screenLayer, { transform: [{ translateY: historyScreen.translateY }] }]}
            >
              <HistoryScreen handlePanHandlers={historyScreen.panHandlers} />
            </Animated.View>
          )}

          {achievementsScreen.isOpen && (
            <Animated.View
              style={[
                styles.screenLayer,
                { transform: [{ translateY: achievementsScreen.translateY }] },
              ]}
            >
              <AchievementsScreen handlePanHandlers={achievementsScreen.panHandlers} />
            </Animated.View>
          )}
        </View>

        <StatusBar style="auto" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    // clips the sliding menu/screen layers to below the navbar instead of
    // letting them bleed above it while off-screen or mid-animation
    overflow: 'hidden',
  },
  menu: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  screenLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bodyInner: {
    flex: 1,
  },
});
