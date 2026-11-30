import { Image } from "expo-image";
import type { ReactNode } from "react";
import { View } from "react-native";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";

interface PaymentItemSummaryProps {
  item: CoproductionDetail;
  status: ReactNode;
}

export default function PaymentItemSummary({ item, status }: PaymentItemSummaryProps) {
  const t = useT();
  const myCountry = useMyCountry();
  return (
    <View className="flex-row items-center gap-3">
      <Image
        source={item.image}
        contentFit={item.imageFit}
        style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: colors.tint }}
      />
      <View className="flex-1">
        <Text className="font-bold text-[16px]">{item.title}</Text>
        <Text className="mt-0.5 text-[12px] text-sub">
          {t("{{name}} 작가 · {{country}} · {{n}}개", {
            name: item.artistName,
            country: t(COUNTRY_LABEL[myCountry]),
            n: item.myQuantity ?? 0,
          })}
        </Text>
        <View className="mt-1 flex-row">{status}</View>
      </View>
    </View>
  );
}
