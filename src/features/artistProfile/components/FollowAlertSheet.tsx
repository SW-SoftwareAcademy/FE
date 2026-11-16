import { useState } from "react";
import { View } from "react-native";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import Toggle from "@/shared/components/ui/Toggle";

interface FollowAlertSheetProps {
  visible: boolean;
  onClose: () => void;
  artistName: string;
}

const OPTIONS = [
  { key: "newShip", title: "새 공동제작", description: "새 배를 띄우면 알려드려요" },
  {
    key: "production",
    title: "제작 진행 소식",
    description: "샘플·제작 과정이 올라오면 알려드려요",
  },
] as const;

export default function FollowAlertSheet({ visible, onClose, artistName }: FollowAlertSheetProps) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    newShip: true,
    production: true,
  });

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">{artistName} 작가의 소식을 알려드릴게요</Text>
      <Text className="mt-1 text-[13px] text-sub">
        받고 싶은 소식만 켜 두세요. 마이페이지에서 언제든 바꿀 수 있어요
      </Text>
      <View className="mt-5 gap-5">
        {OPTIONS.map((option) => (
          <View key={option.key} className="flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-[15px]">{option.title}</Text>
              <Text className="text-[12px] text-sub">{option.description}</Text>
            </View>
            <Toggle
              value={enabled[option.key]}
              onChange={(value) => setEnabled((prev) => ({ ...prev, [option.key]: value }))}
              accessibilityLabel={option.title}
            />
          </View>
        ))}
      </View>
      <Button label="확인" className="mt-12" onPress={onClose} />
    </BottomSheet>
  );
}
