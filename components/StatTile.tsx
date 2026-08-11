import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../styles/theme';

const STAR_SIZE = 30;

type StatTileProps = {
  label: string;
  value: string;
  subtext?: string;
  wide?: boolean;
  showStar?: boolean;
};

export default function StatTile({ label, value, subtext, wide, showStar }: StatTileProps) {
  return (
    <View style={[styles.tile, wide && styles.tileWide]}>
      {showStar && <Ionicons name="star" size={STAR_SIZE} color={colors.gold} style={styles.star} />}
      <Text style={[styles.label, showStar && styles.textWithStarGutter]}>{label}</Text>
      <Text
        style={[styles.value, showStar && styles.textWithStarGutter]}
        numberOfLines={1}
      >
        {value}
      </Text>
      {!!subtext && (
        <Text style={[styles.subtext, showStar && styles.textWithStarGutter]}>{subtext}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    // spelled out instead of the `flex: 1` shorthand — mixing that shorthand
    // with the tileWide override below is unreliable, since RN doesn't
    // guarantee `flex` applies before/after individual flexGrow/flexBasis
    // when both appear in a merged style array
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    backgroundColor: colors.background,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    position: 'relative',
  },
  tileWide: {
    flexGrow: 0,
    flexBasis: 'auto',
    width: '100%',
  },
  star: {
    position: 'absolute',
    top: '50%',
    marginTop: -STAR_SIZE / 2,
    right: spacing.md,
  },
  // keeps text from running under the corner star
  textWithStarGutter: {
    paddingRight: spacing.lg,
  },
  label: {
    ...typography.body,
    fontSize: 12,
    color: colors.textMuted,
  },
  value: {
    ...typography.title,
    fontSize: 24,
    color: colors.text,
    marginTop: spacing.xs,
  },
  subtext: {
    ...typography.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
