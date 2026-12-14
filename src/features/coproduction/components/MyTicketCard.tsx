import { Check } from "lucide-react-native";
import { View } from "react-native";
import useApproxWon from "@/shared/hooks/useApproxWon";
import { withApprox } from "@/shared/lib/approxWon";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useT } from "@/shared/i18n";

interface MyTicketCardProps {
  boardingNumber?: number;
  amount: number;
  // 서버가 표시 통화로 환산한 결제 금액 문구 (없으면 원화 + 참고 금액)
  amountText?: string;
  badge: string;
}

export const formatShortDate = (iso: string) =>
  `${Number(iso.slice(5, 7))}.${Number(iso.slice(8, 10))}`;

export default function MyTicketCard({
  boardingNumber,
  amount,
  amountText,
  badge,
}: MyTicketCardProps) {
  const t = useT();
  const approx = useApproxWon();
  return (
    <View className="rounded-2xl border-[1.5px] border-navy bg-card px-4 py-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-[16px]">내 뱃표</Text>
        <Text className="font-bold text-[13px] text-navy">
          {t("탑승 번호 No.{{n}}", { n: boardingNumber })}
        </Text>
      </View>
      <View className="mt-3 flex-row items-center gap-4">
        <Text className="text-[13px] text-sub">결제 금액</Text>
        <Text className="font-bold text-[15px]">
          {amountText ?? withApprox(formatWon(amount), approx(amount))}
        </Text>
      </View>
      <View className="mt-3 flex-row">
        <View className="flex-row items-center gap-1 rounded-md bg-[#E4EEE6] px-2 py-1">
          <Check size={13} color="#4F7A5A" />
          <Text className="font-bold text-[12px] text-[#4F7A5A]">{badge}</Text>
        </View>
      </View>
    </View>
  );
}
