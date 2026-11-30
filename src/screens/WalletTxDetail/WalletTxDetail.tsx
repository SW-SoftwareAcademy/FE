import { router, useLocalSearchParams } from "expo-router";
import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react-native";
import { Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usdcToWon } from "@/features/coproduction/lib/boardingEstimate";
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import useWalletView from "@/features/wallet/hooks/useWalletView";
import { txDetailRows, txGuide, txStatusLabel } from "@/features/wallet/lib/txDetail";
import { formatSignedUsdc, formatUsd } from "@/features/wallet/lib/walletFormat";
import type { WalletTx } from "@/features/wallet/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

// 지갑 거래 기록 행과 같은 색
const INCOME_COLOR = "#B8862B";
const INCOME_AMOUNT = "#C99A3A";
const INCOME_BG = "#E3EDE8";
const OUTGO_BG = "#EEF0F7";

function TxDetailBody({ tx, ticketOpen }: { tx: WalletTx; ticketOpen: boolean }) {
  const t = useT();
  const income = tx.amount > 0;
  const Arrow = income ? ArrowDown : ArrowUp;
  const usdc = Math.abs(tx.amount);
  const guide = txGuide(tx);

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
      <View className="items-center pt-[19px]">
        <View
          className="h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: income ? INCOME_BG : OUTGO_BG }}
        >
          <Arrow size={26} color={income ? INCOME_COLOR : colors.navy} />
        </View>
        <Text
          className="mt-4 font-bold text-[22px]"
          style={{ color: income ? INCOME_AMOUNT : colors.ink }}
        >
          {formatSignedUsdc(tx.amount)}
        </Text>
        <Text className="mt-2 text-[13px] text-sub">
          ≈ {formatUsd(usdc)} · {t("약 {{text}}", { text: formatWon(usdcToWon(usdc)) })} ·{" "}
          {txStatusLabel(tx)}
        </Text>
      </View>

      <View className="mt-7 gap-[17px] rounded-[14px] border border-line bg-card px-[19px] py-[19px]">
        {txDetailRows(tx).map((row) => (
          <View key={row.label} className="flex-row justify-between gap-4">
            <Text className="text-[13px] text-sub">{row.label}</Text>
            <Text className="flex-1 text-right font-medium text-[13px]">{row.value}</Text>
          </View>
        ))}
        {tx.explorerUrl && (
          <Pressable
            onPress={() => Linking.openURL(tx.explorerUrl!)}
            className="flex-row items-center justify-end gap-1"
            accessibilityRole="link"
          >
            <Text className="font-bold text-[12px] text-navy">블록체인 기록 보기</Text>
            <ExternalLink size={12} color={colors.navy} />
          </Pressable>
        )}
      </View>

      {guide && (
        <View className="mt-3 rounded-xl bg-card px-5 py-5">
          <Text className="font-medium text-[13px] leading-[19px]">{guide}</Text>
        </View>
      )}

      {ticketOpen && tx.ticketId && (
        <Button
          label="관련 뱃표 보기"
          variant="outline"
          className="mt-5 h-12"
          onPress={() =>
            router.push({ pathname: "/tickets/[ticketId]", params: { ticketId: tx.ticketId! } })
          }
        />
      )}
    </ScrollView>
  );
}

export default function WalletTxDetail() {
  const { txId } = useLocalSearchParams<{ txId: string }>();
  const { txs } = useWalletView();
  const { tickets } = useMyTickets();
  const tx = txs.find((item) => item.id === txId);
  const ticketOpen = Boolean(tx?.ticketId && tickets.some((ticket) => ticket.id === tx.ticketId));

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="거래 상세" />
      {tx ? (
        <TxDetailBody tx={tx} ticketOpen={ticketOpen} />
      ) : (
        <Text className="pt-20 text-center text-[14px] text-sub">거래를 찾을 수 없어요</Text>
      )}
    </SafeAreaView>
  );
}
