import { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../styles/theme';

const DESTRUCTIVE = '#EF5350';

type ConfirmModalProps = {
  visible: boolean;
  title: string;
  // body content — plain text, a description + badge icon, whatever the caller needs
  children?: ReactNode;
  confirmLabel?: string;
  // omit to render a single "OK"-style button instead of Cancel/Confirm
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
};

// App-styled stand-in for the native Alert.alert, so confirm/info dialogs
// look like the rest of the app instead of the platform's system alert.
export default function ConfirmModal({
  visible,
  title,
  children,
  confirmLabel = 'OK',
  cancelLabel,
  destructive,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel ?? onConfirm}>
      <Pressable style={styles.backdrop} onPress={onCancel ?? onConfirm}>
        <Pressable style={styles.card} onPress={() => {}}>
          <Text style={styles.title}>{title}</Text>

          {!!children && <View style={styles.body}>{children}</View>}

          <View style={styles.buttonRow}>
            {!!cancelLabel && onCancel && (
              <Pressable onPress={onCancel} hitSlop={8}>
                <Text style={styles.cancelText}>{cancelLabel}</Text>
              </Pressable>
            )}
            <Pressable onPress={onConfirm} hitSlop={8}>
              <Text style={[styles.confirmText, destructive && styles.destructiveText]}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: spacing.lg,
  },
  title: {
    ...typography.title,
    fontSize: 18,
    color: colors.text,
  },
  body: {
    marginTop: spacing.sm,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  cancelText: {
    ...typography.body,
    fontSize: 15,
    color: colors.textMuted,
  },
  confirmText: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  destructiveText: {
    color: DESTRUCTIVE,
  },
});
