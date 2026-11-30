import { ChevronRight, Clock } from "lucide-react-native";
import { Pressable } from "react-native";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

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
  const t = useT();
  return (
    <Pressable
      onPress={onPress}
      className="h-11 flex-row items-center gap-2 rounded-xl bg-terra px-3.5"
    >
      <Clock size={16} color="#FFFFFF" />
      <Text className="flex-1 font-bold text-[14px] text-white">
        {t("결제 대기 {{count}}건 · {{remaining}} 남음", { count, remaining: remainingLabel })}
      </Text>
      <Text className="font-bold text-[13px] text-white">결제하기</Text>
      <ChevronRight size={14} color="#FFFFFF" />
    </Pressable>
  );
}
