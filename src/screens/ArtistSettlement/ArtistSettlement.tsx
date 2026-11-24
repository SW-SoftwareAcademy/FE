import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SETTLEMENTS } from "@/features/artistAccount/api/artistAccountMock";
import { useArtistAccountStore } from "@/features/artistAccount/store/artistAccountStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

export default function ArtistSettlement() {
  const payout = useArtistAccountStore((state) => state.payout);
  const sum = (state: "waiting" | "done") =>
    SETTLEMENTS.filter((item) => item.state === state).reduce(
      (total, item) => total + (item.amount ?? 0),
      0,
    );
  const thisMonth = `${new Date().getMonth() + 1}월`;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title="판매 · 정산" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <View className="mt-3 flex-row rounded-2xl bg-tint px-[18px] py-5">
          <View className="flex-1">
            <Text className="text-[13px] text-sub">정산 대기</Text>
            <Text className="mt-1 font-bold text-[20px]">{formatWon(sum("waiting"))}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-[13px] text-sub">{thisMonth} 정산 완료</Text>
            <Text className="mt-1 font-bold text-[20px]">{formatWon(sum("done"))}</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/artist/settlement/payout")}
          className="mt-6 flex-row items-center"
          accessibilityRole="button"
          accessibilityLabel="정산 받을 곳"
        >
          <View className="flex-1">
            <Text className="font-bold text-[15px]">정산 받을 곳</Text>
            <Text className="mt-0.5 text-[13px] text-sub" numberOfLines={1}>
              {payout.bank.name} •••• {payout.bank.last4} · USDC 지갑 {payout.wallet.address}
            </Text>
          </View>
          <ChevronRight size={20} color={colors.ink} />
        </Pressable>

        <Text className="mt-8 font-bold text-[16px]">공동제작별</Text>
        {SETTLEMENTS.map((item) => (
          <Pressable
            key={item.id}
            onPress={() =>
              item.state === "notYet" ? undefined : router.push(`/artist/settlement/${item.id}`)
            }
            disabled={item.state === "notYet"}
            className="mt-4 flex-row items-center gap-3"
            accessibilityRole="button"
            accessibilityLabel={`${item.title} 정산 상세`}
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
                {item.amount ? formatWon(item.amount) : "—"}
              </Text>
              <Text
                className={`mt-0.5 text-[12px] ${item.state === "waiting" ? "text-terra" : "text-sub"}`}
              >
                {item.stateLabel}
              </Text>
            </View>
          </Pressable>
        ))}

        <Text className="mt-8 text-[12px] leading-[18px] text-sub">
          {"정산은 발송 완료 뒤 3일 안에 JOGAKBO가\n확인하고 보내요 · 수수료 10%"}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
