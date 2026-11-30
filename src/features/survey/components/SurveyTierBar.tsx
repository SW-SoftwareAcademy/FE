import { View } from "react-native";
import { getCurrentTierIndex, getTierFill } from "@/features/survey/lib/tier";
import type { SurveyTier } from "@/features/survey/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface SurveyTierBarProps {
  tiers: SurveyTier[];
  quantity: number;
  muted?: boolean;
}

export default function SurveyTierBar({ tiers, quantity, muted = false }: SurveyTierBarProps) {
  const t = useT();
  const fills = getTierFill(tiers, quantity);
  const current = muted ? -1 : getCurrentTierIndex(tiers, quantity);
  const fillColor = muted ? "#A79E89" : colors.navy;

  return (
    <View className="flex-row gap-1">
      {tiers.map((tier, index) => {
        const active = index === current;

        return (
          <View key={tier.minQuantity} className="flex-1">
            <View className="h-1.5 overflow-hidden rounded-full bg-line">
              <View
                className="h-full rounded-full"
                style={{ width: `${fills[index] * 100}%`, backgroundColor: fillColor }}
              />
            </View>
            <Text className={`mt-2 text-[12px] ${active ? "text-navy" : "text-sub"}`}>
              {t("{{n}}개부터", { n: tier.minQuantity })}
            </Text>
            <Text className={`text-[13px] ${active ? "font-bold text-navy" : "text-sub"}`}>
              {formatWon(tier.price)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
