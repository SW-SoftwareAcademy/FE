import { Modal, StyleSheet, View } from "react-native";
import LatticeDoor from "@/features/guide/components/LatticeDoor";
import Text from "@/shared/components/ui/Text";

export default function GuideLoadingCard({
  visible,
  title = "비책에서 불러오는 중이에요",
  description = "사진 · 이름 · 단가 · 나라별 문구를\n채우고 있어요",
}: {
  visible: boolean;
  title?: string;
  description?: string;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View className="w-[280px] items-center rounded-[20px] bg-paper px-6 pb-6 pt-6">
          {visible && <LatticeDoor />}
          <Text className="mt-[18px] font-medium text-[18px]">{title}</Text>
          <Text className="mt-1.5 text-center text-[14px] leading-[21px] text-sub">
            {description}
          </Text>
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
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
});
