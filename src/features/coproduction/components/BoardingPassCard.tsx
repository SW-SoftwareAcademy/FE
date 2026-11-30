import { View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useT } from "@/shared/i18n";

interface BoardingPassCardProps {
  badge: string;
  title: string;
  caption: string;
  dateLabel: string;
  estimatedTotal: number;
}

export default function BoardingPassCard({
  badge,
  title,
  caption,
  dateLabel,
  estimatedTotal,
}: BoardingPassCardProps) {
  const t = useT();
  return (
    <View className="overflow-hidden rounded-2xl border-[1.5px] border-navy bg-card">
      <View className="h-9 flex-row items-center justify-between bg-navy px-3.5">
        <Text className="font-bold text-[12px] text-white">뱃표 · Boarding pass</Text>
        <Text className="font-bold text-[15px] text-white">{badge}</Text>
      </View>
      <View className="px-3.5 pb-4 pt-3.5">
        <Text className="font-bold text-[16px]">{title}</Text>
        <Text className="mt-1 text-[12px] text-sub">{caption}</Text>
        <View className="mt-3.5 h-1 bg-line" />
        <View className="mt-3 flex-row items-center justify-between">
          <Text className="text-[12px]">{dateLabel}</Text>
          <Text className="font-bold text-[13px]">
            {t("예상 {{amount}}", { amount: formatWon(estimatedTotal) })}
          </Text>
        </View>
      </View>
    </View>
  );
}
