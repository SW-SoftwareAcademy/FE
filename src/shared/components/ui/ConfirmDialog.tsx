import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface ConfirmDialogProps {
  visible: boolean;
  icon?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
  cancelLabel?: string;
  confirmLabel: string;
  destructive?: boolean;
  single?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onDismiss?: () => void;
}

export default function ConfirmDialog({
  visible,
  icon,
  title,
  description,
  children,
  cancelLabel = "취소",
  confirmLabel,
  destructive = false,
  single = false,
  onCancel,
  onConfirm,
  onDismiss = onCancel,
}: ConfirmDialogProps) {
  const t = useT();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel={t("닫기")} />
        <View style={styles.card}>
          {icon && <View className="mb-3 items-center">{icon}</View>}
          <Text className="text-center font-bold text-[18px]">{title}</Text>
          {description && (
            <Text className="mt-1.5 text-center text-[13px] text-sub">{description}</Text>
          )}
          {children}
          <View className="mt-4 flex-row gap-2">
            {!single && (
              <Pressable
                onPress={onCancel}
                className="h-12 flex-1 items-center justify-center rounded-xl bg-tint"
              >
                <Text className="font-bold text-[15px]">{cancelLabel}</Text>
              </Pressable>
            )}
            <Pressable
              onPress={onConfirm}
              className={`h-12 flex-1 items-center justify-center rounded-xl ${
                destructive ? "bg-terra" : "bg-navy active:bg-navy-pressed"
              }`}
            >
              <Text className="font-bold text-[15px] text-white">{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  card: {
    width: "100%",
    maxWidth: 320,
    borderRadius: 20,
    backgroundColor: colors.paper,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 22,
  },
});
