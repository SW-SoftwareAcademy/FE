import { View } from "react-native";
import Text from "@/shared/components/ui/Text";

// 공동제작 상세의 작가 문의 목록과 같은 모양
export default function InquiryStatusPill({ answered }: { answered: boolean }) {
  return (
    <View
      className={`self-start rounded-full border px-2 py-0.5 ${answered ? "border-navy" : "border-sub"}`}
    >
      <Text className={`font-medium text-[12px] ${answered ? "text-navy" : "text-sub"}`}>
        {answered ? "답변 완료" : "답변 대기"}
      </Text>
    </View>
  );
}
