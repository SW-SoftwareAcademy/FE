import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSettlements } from "@/features/artistAccount/hooks/useSettlements";
import type { SettlementItem } from "@/features/artistAccount/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

function SettlementRow({ item }: { item: SettlementItem }) {
  const t = useT();
  const { settlementId } = item;
  return (
    <Pressable
      onPress={() => settlementId && router.push(`/artist/settlement/${settlementId}`)}
      disabled={!settlementId}
      className="mt-4 flex-row items-center gap-3"
      accessibilityRole="button"
      accessibilityLabel={t("{{title}} 정산 상세", { title: item.title })}
    >
      <Image source={item.image} style={{ width: 48, height: 48, borderRadius: 8 }} />
      <View className="flex-1">
        <Text className="font-bold text-[15px]" numberOfLines={1}>
          {item.title}
        </Text>
        <Text className="mt-0.5 text-[13px] text-sub">{item.summary}</Text>
      </View>
      <View className="items-end">
        <Text className="font-bold text-[15px]">
          {item.amount !== undefined ? formatWon(item.amount) : "—"}
        </Text>
        <Text
          className={`mt-0.5 text-[12px] ${item.state === "waiting" ? "text-terra" : "text-sub"}`}
        >
          {item.stateLabel}
        </Text>
      </View>
    </Pressable>
  );
}

export default function ArtistSettlement() {
  const t = useT();
  const {
    items,
    waitingAmount,
    completedAmount,
    month,
    destination,
    isPending,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useSettlements();
  const thisMonth = month ? Number(month.slice(5, 7)) : new Date().getMonth() + 1;
  const destinationLabel =
    [
      destination?.bankAccountMasked,
      destination?.walletAddressMasked &&
        t("USDC 지갑 {{address}}", { address: destination.walletAddressMasked }),
    ]
      .filter(Boolean)
      .join(" · ") || t("아직 등록하지 않았어요");

  const header = (
    <>
      <View className="mt-3 flex-row rounded-2xl bg-tint px-[18px] py-5">
        <View className="flex-1">
          <Text className="text-[13px] text-sub">정산 대기</Text>
          <Text className="mt-1 font-bold text-[20px]">{formatWon(waitingAmount)}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[13px] text-sub">
            {t("{{month}}월 정산 완료", { month: thisMonth })}
          </Text>
          <Text className="mt-1 font-bold text-[20px]">{formatWon(completedAmount)}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => router.push("/artist/settlement/payout")}
        className="mt-6 flex-row items-center"
        accessibilityRole="button"
        accessibilityLabel={t("정산 받을 곳")}
      >
        <View className="flex-1">
          <Text className="font-bold text-[15px]">정산 받을 곳</Text>
          <Text className="mt-0.5 text-[13px] text-sub" numberOfLines={1}>
            {destinationLabel}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.ink} />
      </Pressable>

      <Text className="mt-8 font-bold text-[16px]">공동제작별</Text>
    </>
  );

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="판매 · 정산" />
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SettlementRow item={item} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isPending ? (
            <Skeleton height={48} radius={8} style={{ marginTop: 16 }} />
          ) : (
            <Text className="mt-4 text-[14px] text-sub">
              {isError
                ? getApiErrorMessage(error, "정산 내역을 불러오지 못했어요")
                : "아직 정산할 공동제작이 없어요"}
            </Text>
          )
        }
        ListFooterComponent={
          <Text className="mt-8 text-[12px] leading-[18px] text-sub">
            {"정산은 발송 완료 뒤 3일 안에 JOGAKBO가\n확인하고 보내요 · 수수료 10%"}
          </Text>
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
      />
    </SafeAreaView>
  );
}
