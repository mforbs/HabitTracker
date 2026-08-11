import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography } from '../styles/theme';

const MENU_ITEMS = ['Habits', 'History', 'Statistics', 'Achievements'];

type SideMenuProps = {
  onPressItem?: (item: string) => void;
};

export default function SideMenu({ onPressItem }: SideMenuProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom },
      ]}
    >
      {MENU_ITEMS.map((item) => (
        <TouchableOpacity key={item} onPress={() => onPressItem?.(item)}>
          <Text style={styles.item}>{item}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  item: {
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.md,
  },
});
