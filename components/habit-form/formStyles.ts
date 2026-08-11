import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../styles/theme';

export const formStyles = StyleSheet.create({
  label: {
    ...typography.body,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
});
