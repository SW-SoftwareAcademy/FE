import { Pressable, View } from "react-native";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";

interface MoreSheetProps {
  visible: boolean;
  onClose: () => void;
  onShare: () => void;
  onReport: () => void;
}

export default function MoreSheet({ visible, onClose, onShare, onReport }: MoreSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="pb-8">
        <Pressable onPress={onShare} className="py-4">
          <Text className="text-[16px]">링크 공유하기</Text>
        </Pressable>
        <View className="h-px bg-line" />
        <Pressable onPress={onReport} className="py-4">
          <Text className="text-[16px] text-terra">신고하기</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}
