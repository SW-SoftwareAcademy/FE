import { ActivityIndicator, Modal, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export default function CheckingOverlay({ visible, label }: { visible: boolean; label: string }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 items-center justify-center bg-black/30">
        <View className="items-center rounded-2xl bg-paper px-8 py-6">
          <ActivityIndicator color={colors.navy} />
          <Text className="mt-3 font-medium text-[14px]">{label}</Text>
        </View>
      </View>
    </Modal>
  );
}
