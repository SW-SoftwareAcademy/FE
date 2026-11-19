import { Image } from "expo-image";
import { router } from "expo-router";
import { MinusCircle } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import PaymentHeader from "@/features/coproduction/components/PaymentHeader";
import PaymentItemSummary from "@/features/coproduction/components/PaymentItemSummary";
import useCoproductionsQuery from "@/features/coproduction/hooks/useCoproductionsQuery";
import type { CoproductionDetail, CoproductionSummary } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

function OtherShipCard({ item }: { item: CoproductionSummary }) {
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/coproductions/[coproductionId]",
          params: { coproductionId: item.id },
        })
      }
      className="w-[188px] overflow-hidden rounded-2xl border border-line bg-card"
    >
      <Image
        source={item.image}
        contentFit={item.imageFit}
        style={{ width: "100%", height: 104, backgroundColor: colors.tint }}
      />
      <View className="px-3 pb-4 pt-3">
        <Text className="font-bold text-[13px]" numberOfLines={1}>
          {item.title}
        </Text>
        <Text className="mt-1.5 text-[12px] text-navy">
          {item.currentQuantity}/{item.goalQuantity}개 · 마감 D-{item.daysLeft}
        </Text>
      </View>
    </Pressable>
  );
}

export default function PaymentExpiredBody({ item }: { item: CoproductionDetail }) {
  const { data } = useCoproductionsQuery("recruiting", "deadline");
  const others = (data ?? []).filter(
    (other) => other.artistId === item.artistId && other.id !== item.id,
  );

  return (
    <View className="flex-1">
      <PaymentHeader title={item.title} />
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
              내 자리(No.{item.boardingNumber})가 다른 분께 넘어갔어요
            </Text>
            <Text className="mt-1.5 text-[13px] leading-[20px] text-sub">
              결제 기한(48시간) 안에 결제하지 않아 자동으로 취소됐어요. 결제한 금액은 없어요.
            </Text>
          </View>
        </View>
        {others.length > 0 && (
          <View className="mt-8">
            <Text className="px-5 font-bold text-[17px]">{item.artistName} 작가의 다른 배</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingTop: 12 }}
            >
              {others.map((other) => (
                <OtherShipCard key={other.id} item={other} />
              ))}
            </ScrollView>
          </View>
        )}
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
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy"
        >
          <Text className="font-bold text-[16px] text-white">
            {item.artistName} 작가 다른 배 보기
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
