import { useLocalSearchParams } from "expo-router";
import { ArrowUpRight } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SETTLEMENT_FEE_RATE, SETTLEMENTS } from "@/features/artistAccount/api/artistAccountMock";
import { useArtistAccountStore } from "@/features/artistAccount/store/artistAccountStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row justify-between">
      <Text className={bold ? "font-bold text-[15px]" : "text-[14px] text-sub"}>{label}</Text>
      <Text className={bold ? "font-bold text-[15px]" : "font-medium text-[14px]"}>{value}</Text>
    </View>
  );
}

export default function ArtistSettlementDetail() {
  const { settlementId } = useLocalSearchParams<{ settlementId: string }>();
  const payout = useArtistAccountStore((state) => state.payout);
  const showToast = useToastStore((state) => state.show);
  const item = SETTLEMENTS.find((settlement) => settlement.id === settlementId);

  if (!item) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
        <BackHeader title="정산 상세" />
      </SafeAreaView>
    );
  }

  const total = item.cardAmount + item.usdcAmount;
  const fee = Math.round(total * SETTLEMENT_FEE_RATE);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title="정산 상세" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <Text className="mt-3 font-bold text-[20px]">{item.title}</Text>
        <Text className="mt-1 text-[13px] text-sub">
          {item.summary}
          {item.shippedLabel ? ` · ${item.shippedLabel}` : ""}
        </Text>

        <View className="mt-5 gap-3 rounded-2xl bg-tint px-[18px] py-5">
          <Row label={`카드 결제 ${item.cardQuantity}개`} value={formatWon(item.cardAmount)} />
          <Row label={`USDC 결제 ${item.usdcQuantity}개`} value={formatWon(item.usdcAmount)} />
          <Row label="결제 총액 (상품 금액)" value={formatWon(total)} />
          <Row label="수수료 10%" value={`−${formatWon(fee)}`} />
          <Row label="정산 금액" value={formatWon(total - fee)} bold />
        </View>
        <Text className="mt-3 text-[12px] text-sub">
          배송비와 관세·세금은 정산 금액에 들어가지 않아요
        </Text>

        <Text className="mt-8 font-bold text-[16px]">받은 내역</Text>
        {item.bankPaid || item.usdcPaid ? (
          <>
            {item.bankPaid && (
              <View className="mt-4 flex-row items-center justify-between">
                <View>
                  <Text className="font-medium text-[15px]">계좌 입금 · 관리자 처리</Text>
                  <Text className="mt-0.5 text-[13px] text-sub">
                    {item.bankPaid.date} · {payout.bank.name} •••• {payout.bank.last4}
                  </Text>
                </View>
                <Text className="font-bold text-[15px]">{formatWon(item.bankPaid.amount)}</Text>
              </View>
            )}
            {item.usdcPaid && (
              <View className="mt-5 flex-row items-center justify-between">
                <View>
                  <Text className="font-medium text-[15px]">USDC 자동 지급 · 테스트넷</Text>
                  <Text className="mt-0.5 text-[13px] text-sub">
                    {item.usdcPaid.date} · {payout.wallet.address}
                  </Text>
                </View>
                <Text className="font-bold text-[15px]">{item.usdcPaid.amount}</Text>
              </View>
            )}
            <Pressable
              onPress={() => showToast("테스트넷 기록 보기는 곧 열려요")}
              className="mt-6 flex-row items-center gap-1 self-start"
              hitSlop={8}
              accessibilityRole="link"
            >
              <Text className="font-medium text-[14px] text-navy">블록체인 기록 보기</Text>
              <ArrowUpRight size={16} color={colors.navy} />
            </Pressable>
          </>
        ) : (
          <Text className="mt-3 text-[14px] text-sub">
            발송을 마치면 3일 안에 JOGAKBO가 확인하고 보내요
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
