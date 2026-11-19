import { View } from "react-native";
import type { CoproductionTier } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";

interface PriceTiersProps {
  tiers: CoproductionTier[];
  quantity: number;
  goalQuantity: number;
}

const getFill = (tiers: CoproductionTier[], index: number, quantity: number) => {
  const end = tiers[index + 1]?.minQuantity ?? tiers[index].minQuantity + 20;
  const start = tiers[index].minQuantity;

  return Math.max(0, Math.min(1, (quantity - start) / (end - start)));
};

export default function PriceTiers({ tiers, quantity, goalQuantity }: PriceTiersProps) {
  const current = tiers.reduce(
    (acc, tier, index) => (quantity >= tier.minQuantity ? index : acc),
    0,
  );

  return (
    <View>
      <Text className="font-medium text-[14px] text-navy">모일수록 단가가 내려가요</Text>
      <View className="mt-2 flex-row gap-1">
        {tiers.map((tier, index) => {
          const active = index === current;

          return (
            <View key={tier.label} className="flex-1">
              <View className="h-1.5 overflow-hidden rounded-full bg-line">
                <View
                  className="h-full rounded-full bg-navy"
                  style={{ width: `${getFill(tiers, index, quantity) * 100}%` }}
                />
              </View>
              <Text className={`mt-2 text-[12px] ${active ? "text-navy" : "text-sub"}`}>
                {tier.label}
              </Text>
              <Text className={`text-[13px] ${active ? "font-bold text-navy" : "text-sub"}`}>
                {formatWon(tier.price)}
              </Text>
            </View>
          );
        })}
      </View>
      <Text className="mt-3 text-[12px] leading-[18px] text-sub">
        {`목표 ${goalQuantity}개를 넘겨도 마감까지 탑승할 수 있어요\n결제는 마감 때 최종 단가로 한 번 해요`}
      </Text>
    </View>
  );
}
