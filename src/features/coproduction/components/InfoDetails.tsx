import { View } from "react-native";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { MY_COUNTRY } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";

export function ShippingDetail({ item }: { item: CoproductionDetail }) {
  return (
    <View>
      <Text className="text-[13px] leading-[20px] text-sub">{item.shippingDescription}</Text>
      <View className="mt-3 gap-1">
        {item.shippingCountries.map((country) => {
          const mine = country.code === MY_COUNTRY;
          const myQuantity = item.myQuantity ?? 2;

          return (
            <View key={country.code} className={`rounded-xl px-2.5 py-3 ${mine ? "bg-tint" : ""}`}>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Text className="font-bold text-[15px]">{country.label}</Text>
                  {mine && <Text className="font-medium text-[12px] text-navy">현재 내 위치</Text>}
                </View>
                <Text className="font-bold text-[14px]">
                  {country.peopleCount}명 · {country.quantity}개
                </Text>
              </View>
              <Text className="mt-1 text-[13px] text-sub">
                개당 {formatWon(country.perUnitFee)}
                {mine
                  ? ` · 내 몫(${myQuantity}개) ${formatWon(country.perUnitFee * myQuantity)}`
                  : country.note
                    ? ` · ${country.note}`
                    : ""}
              </Text>
            </View>
          );
        })}
      </View>
      <Text className="mt-3 text-[12px] leading-[19px] text-sub">{item.shippingNotes}</Text>
    </View>
  );
}

export function PaymentDetail({ item }: { item: CoproductionDetail }) {
  const raised = item.price * item.currentQuantity;
  const goal = item.price * item.goalQuantity;
  const ratio = raised / goal;

  return (
    <View>
      <View className="flex-row justify-between py-2">
        <Text className="text-[14px] text-sub">모집 금액</Text>
        <Text className="font-bold text-[14px] text-coral">{formatWon(raised)}</Text>
      </View>
      <View className="flex-row justify-between py-2">
        <Text className="text-[14px] text-sub">목표 금액</Text>
        <Text className="font-medium text-[14px]">{formatWon(goal)}</Text>
      </View>
      <View className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <View
          className="h-full rounded-full bg-coral"
          style={{ width: `${Math.min(1, ratio) * 100}%` }}
        />
      </View>
      <Text className="mt-1 text-right text-[12px] text-coral">{Math.floor(ratio * 100)}%</Text>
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
