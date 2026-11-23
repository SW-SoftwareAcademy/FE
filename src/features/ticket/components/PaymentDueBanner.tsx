import { ChevronRight, Clock } from "lucide-react-native";
import { Pressable } from "react-native";
import Text from "@/shared/components/ui/Text";

interface PaymentDueBannerProps {
  count: number;
  remainingLabel: string;
  onPress: () => void;
}

export default function PaymentDueBanner({
  count,
  remainingLabel,
  onPress,
}: PaymentDueBannerProps) {
  return (
    <Pressable
      onPress={onPress}
      className="h-11 flex-row items-center gap-2 rounded-xl bg-terra px-3.5"
    >
      <Clock size={16} color="#FFFFFF" />
      <Text className="flex-1 font-bold text-[14px] text-white">
        결제 대기 {count}건 · {remainingLabel} 남음
      </Text>
      <Text className="font-bold text-[13px] text-white">결제하기</Text>
      <ChevronRight size={14} color="#FFFFFF" />
    </Pressable>
  );
}
