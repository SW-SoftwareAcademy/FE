import { router } from "expo-router";
import { MinusCircle } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import OtherShipsRow from "@/features/coproduction/components/OtherShipsRow";
import PaymentHeader from "@/features/coproduction/components/PaymentHeader";
import PaymentItemSummary from "@/features/coproduction/components/PaymentItemSummary";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

export default function PaymentExpiredBody({ item }: { item: CoproductionDetail }) {
  const t = useT();
  return (
    <View className="flex-1">
      <PaymentHeader title={item.title} projectId={item.id} />
      <View className="h-14 items-center justify-center bg-line">
        <Text className="font-bold text-[15px]">결제 기한이 지나 탑승이 취소됐어요</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingVertical: 20, paddingBottom: 32 }}>
        <View className="px-5">
          <PaymentItemSummary
            item={item}
            status={
              <View className="flex-row items-center gap-1 rounded-md bg-line px-1.5 py-0.5">
                <MinusCircle size={12} color={colors.sub} />
                <Text className="font-bold text-[12px] text-sub">탑승 취소됨</Text>
              </View>
            }
          />
          <View className="mt-5 rounded-xl border border-line bg-card px-4 py-3.5">
            <Text className="font-bold text-[15px]">
              {t("내 자리(No.{{n}})가 다른 분께 넘어갔어요", { n: item.boardingNumber })}
            </Text>
            <Text className="mt-1.5 text-[13px] leading-[20px] text-sub">
              결제 기한(24시간) 안에 결제하지 않아 자동으로 취소됐어요. 결제한 금액은 없어요.
            </Text>
          </View>
        </View>
        <View className="mt-8">
          <OtherShipsRow
            artistId={item.artistId}
            artistName={item.artistName}
            excludeId={item.id}
          />
        </View>
      </ScrollView>
      <View
        className="bg-paper px-4 pb-3 pt-3"
        style={{
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: -2 },
          elevation: 6,
        }}
      >
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/artists/[artistId]",
              params: { artistId: item.artistId, tab: "ships" },
            })
          }
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
        >
          <Text className="font-bold text-[16px] text-white">
            {t("{{name}} 작가 다른 배 보기", { name: item.artistName })}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
