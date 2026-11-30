import { CreditCard } from "lucide-react-native";
import { View } from "react-native";
import BoatScene from "@/features/coproduction/components/BoatScene";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

export default function PaymentBoatCard({ item }: { item: CoproductionDetail }) {
  const t = useT();
  return (
    <View className="overflow-hidden rounded-2xl border border-line bg-card">
      <View className="h-[47px] flex-row items-center justify-between px-[15px]">
        <View className="flex-row items-center gap-1.5">
          <CreditCard size={14} color={colors.terra} />
          <Text className="font-bold text-[12px] text-terra">결제 진행</Text>
        </View>
        <Text className="font-bold text-[12px] text-terra">
          {t("결제 기한 {{time}}", { time: item.remainingLabel })}
        </Text>
      </View>
      <BoatScene
        filledSeats={BOAT_SEAT_COUNT}
        mySeat={item.boardingNumber ? BOAT_SEAT_COUNT - 4 : undefined}
      />
      <View className="px-[15px] pb-5 pt-2">
        <Text className="font-bold text-[22px]">
          {t("{{total}}명 중 {{paid}}명 결제", { total: item.totalPeople, paid: item.paidPeople })}
        </Text>
        <Text className="mt-1 text-[12px] text-sub">모두 결제하면 배가 출항해요</Text>
      </View>
    </View>
  );
}
