import { View } from "react-native";
import { RANKING_RULES } from "@/features/ranking/constants";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";

interface RankingInfoSheetProps {
  visible: boolean;
  onClose: () => void;
}

export default function RankingInfoSheet({ visible, onClose }: RankingInfoSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">랭킹은 이렇게 정해져요</Text>
      {RANKING_RULES.map((rule) => (
        <View key={rule.title} className="mt-5">
          <Text className="font-bold text-[15px] text-navy">{rule.title}</Text>
          <Text className="mt-0.5 text-[13px]">{rule.description}</Text>
        </View>
      ))}
      <View className="mt-5 rounded-lg bg-tint/50 px-3.5 py-3">
        <Text className="text-[13px]">광고나 유료 노출은 순위에 영향을 주지 않아요</Text>
      </View>
      <Button label="확인" className="mt-6" onPress={onClose} />
    </BottomSheet>
  );
}
