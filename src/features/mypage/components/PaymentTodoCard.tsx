import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface PaymentTodoCardProps {
  title: string;
  count: number;
  remainingLabel: string;
  onPress: () => void;
}

export default function PaymentTodoCard({
  title,
  count,
  remainingLabel,
  onPress,
}: PaymentTodoCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className="rounded-[14px] border-[1.5px] border-coral bg-[#FDF3EF] px-3.5 py-3.5"
    >
      <View className="self-start rounded-[5px] bg-terra px-1.5 py-0.5">
        <Text className="font-bold text-[12px] text-white">
          결제 대기{count > 1 ? ` ${count}건` : ""} · {remainingLabel}
        </Text>
      </View>
      <View className="mt-1.5 flex-row items-center gap-2">
        <Text className="flex-1 font-bold text-[15px]" numberOfLines={1}>
          {count > 1 ? `결제가 열린 배가 ${count}척 있어요` : `${title} 결제가 열렸어요`}
        </Text>
        <View className="flex-row items-center gap-0.5">
          <Text className="font-bold text-[13px]">결제하기</Text>
          <ChevronRight size={14} color={colors.ink} />
        </View>
      </View>
    </Pressable>
  );
}
