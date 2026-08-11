import { StyleSheet, TextInput, TextInputProps } from 'react-native';
import { colors, spacing, typography } from '../../styles/theme';

export default function FormTextInput({ style, ...props }: TextInputProps) {
  return (
    <TextInput style={[styles.input, style]} placeholderTextColor={colors.textMuted} {...props} />
  );
}

const styles = StyleSheet.create({
  input: {
    ...typography.body,
    color: colors.text,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
