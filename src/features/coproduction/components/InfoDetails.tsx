import { View } from "react-native";
import { amountProgress } from "@/features/coproduction/lib/status";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";

export function ShippingDetail({ item }: { item: CoproductionDetail }) {
  const t = useT();
  const myCountry = useMyCountry();
  return (
    <View>
      <Text className="text-[13px] leading-[20px] text-sub">{item.shippingDescription}</Text>
      <View className="mt-3 gap-1">
        {item.shippingCountries.map((country) => {
          const mine = country.isMine ?? country.code === myCountry;
          const myQuantity = item.myQuantity ?? 0;

          return (
            <View key={country.code} className={`rounded-xl px-2.5 py-3 ${mine ? "bg-tint" : ""}`}>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Text className="font-bold text-[15px]">{country.label}</Text>
                  {mine && <Text className="font-medium text-[12px] text-navy">현재 내 위치</Text>}
                </View>
                <Text className="font-bold text-[14px]">
                  {t("{{people}}명 · {{n}}개", {
                    people: country.peopleCount,
                    n: country.quantity,
                  })}
                </Text>
              </View>
              <Text className="mt-1 text-[13px] text-sub">
                {t("개당 {{fee}}", {
                  fee: country.perUnitFeeText ?? formatWon(country.perUnitFee),
                })}
                {mine && myQuantity > 0
                  ? t(" · 내 몫({{n}}개) {{amount}}", {
                      n: myQuantity,
                      amount: country.myShareText ?? formatWon(country.perUnitFee * myQuantity),
                    })
                  : country.note
                    ? ` · ${country.note}`
                    : ""}
              </Text>
            </View>
          );
        })}
      </View>
      {item.shippingNotes.length > 0 && (
        <Text className="mt-3 text-[12px] leading-[19px] text-sub">{item.shippingNotes}</Text>
      )}
    </View>
  );
}

export function PaymentDetail({ item }: { item: CoproductionDetail }) {
  const { funded: raised, goal, rate } = amountProgress(item);
  const ratio = rate / 100;

  return (
    <View>
      <View className="flex-row justify-between py-2">
        <Text className="text-[14px] text-sub">모집 금액</Text>
        <Text className="font-bold text-[14px] text-coral">
          {item.fundedText ?? formatWon(raised)}
        </Text>
      </View>
      <View className="flex-row justify-between py-2">
        <Text className="text-[14px] text-sub">목표 금액</Text>
        <Text className="font-medium text-[14px]">{item.goalText ?? formatWon(goal)}</Text>
      </View>
      <View className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <View
          className="h-full rounded-full bg-coral"
          style={{ width: `${Math.min(1, ratio) * 100}%` }}
        />
      </View>
      <Text className="mt-1 text-right text-[12px] text-coral">{rate}%</Text>
      <Text className="mt-2 text-[12px] leading-[19px] text-sub">{item.paymentNotes}</Text>
    </View>
  );
}

export function GoodsInfoDetail({ item }: { item: CoproductionDetail }) {
  return (
    <View className="gap-2.5">
      {item.goodsInfo.map((row) => (
        <View key={row.label} className="flex-row">
          <Text className="w-[60px] text-[13px] text-sub">{row.label}</Text>
          <Text className="flex-1 font-medium text-[13px]">{row.value}</Text>
        </View>
      ))}
    </View>
  );
}
