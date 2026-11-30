import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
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
  const t = useT();
  return (
    <Pressable
      onPress={onPress}
      className="rounded-[14px] border-[1.5px] border-coral bg-[#FDF3EF] px-3.5 py-3.5"
    >
      <View className="self-start rounded-[5px] bg-terra px-1.5 py-0.5">
        <Text className="font-bold text-[12px] text-white">
          {count > 1
            ? t("결제 대기 {{n}}건 · {{remaining}}", { n: count, remaining: remainingLabel })
            : t("결제 대기 · {{remaining}}", { remaining: remainingLabel })}
        </Text>
      </View>
      <View className="mt-1.5 flex-row items-center gap-2">
        <Text className="flex-1 font-bold text-[15px]" numberOfLines={1}>
          {count > 1
            ? t("결제가 열린 배가 {{n}}척 있어요", { n: count })
            : t("{{title}} 결제가 열렸어요", { title })}
        </Text>
        <View className="flex-row items-center gap-0.5">
          <Text className="font-bold text-[13px]">결제하기</Text>
          <ChevronRight size={14} color={colors.ink} />
        </View>
      </View>
    </Pressable>
  );
}
