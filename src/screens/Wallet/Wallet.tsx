import { router, useLocalSearchParams } from "expo-router";
import { Wallet as WalletIcon } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usdcToWon } from "@/features/coproduction/lib/boardingEstimate";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import ChargeSheet from "@/features/wallet/components/ChargeSheet";
import FaucetSheet from "@/features/wallet/components/FaucetSheet";
import WalletTxRow from "@/features/wallet/components/WalletTxRow";
import useWalletView from "@/features/wallet/hooks/useWalletView";
import { formatTxDate, formatUsd, formatUsdc } from "@/features/wallet/lib/walletFormat";
import type { WalletTx, WalletTxKind } from "@/features/wallet/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import CenterButton from "@/shared/components/ui/CenterButton";
import SortMenu from "@/shared/components/ui/SortMenu";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";
import { useAutoConnectWallet } from "@/features/web3/hooks/useCircleWallet";

type TxFilter = "all" | WalletTxKind;

const FILTER_LABEL: Record<TxFilter, string> = {
  all: "전체",
  payment: "결제",
  refund: "환불",
  charge: "충전",
};

const CARD_SUB_TEXT = "#C8CDE3";

const groupByDate = (txs: WalletTx[]) =>
  txs.reduce<{ date: string; items: WalletTx[] }[]>((groups, tx) => {
    const date = formatTxDate(tx.createdAt);
    const last = groups[groups.length - 1];
    if (last?.date === date) last.items.push(tx);
    else groups.push({ date, items: [tx] });
    return groups;
  }, []);

function EmptyTxs() {
  return (
    <View className="items-center pt-14">
      <View className="h-[72px] w-[100px] items-center justify-center rounded-xl bg-line">
        <WalletIcon size={28} color={colors.sub} />
      </View>
      <Text className="mt-4 font-bold text-[15px]">아직 거래 기록이 없어요</Text>
      <Text className="mt-1.5 text-[12px] text-sub">공동제작에 결제하면 여기에 쌓여요</Text>
    </View>
  );
}

function NoWallet() {
  const [open, setOpen] = useState(false);

  return (
    <View className="flex-1 items-center justify-center px-5 pb-20">
      <View className="h-[72px] w-[100px] items-center justify-center rounded-xl bg-line">
        <WalletIcon size={28} color={colors.sub} />
      </View>
      <Text className="mt-4 font-bold text-[17px]">아직 만든 지갑이 없어요</Text>
      <Text className="mt-1.5 text-center text-[13px] text-sub">
        지갑이 있으면 공동제작을 USDC로 바로 결제할 수 있어요
      </Text>
      <CenterButton label="지갑 만들기" className="mt-6" onPress={() => setOpen(true)} />
      <WalletCreateSheet visible={open} onClose={() => setOpen(false)} />
    </View>
  );
}

export default function Wallet() {
  const { mockEmpty } = useLocalSearchParams<{ mockEmpty?: string }>();
  const t = useT();
  const view = useWalletView();
  // 이미 만든 지갑은 PIN 없이 자동 연결 (확인하는 동안 '지갑 없음'을 보이지 않는다)
  const { checking } = useAutoConnectWallet();
  const [filter, setFilter] = useState<TxFilter>("all");
  const [chargeKey, setChargeKey] = useState(0);
  const [chargeOpen, setChargeOpen] = useState(false);
  const [faucetOpen, setFaucetOpen] = useState(false);
  const allTxs = mockEmpty === "1" ? [] : view.txs;
  const visible = filter === "all" ? allTxs : allTxs.filter((tx) => tx.kind === filter);
  const balance = view.balance;

  const openTx = (tx: WalletTx) => () =>
    router.push({ pathname: "/wallet/[txId]", params: { txId: tx.id } });

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="내 지갑" />
      {checking && !view.hasWallet ? (
        <View className="flex-1 items-center justify-center pb-20">
          <ActivityIndicator color={colors.navy} />
          <Text className="mt-3 text-[13px] text-sub">지갑을 확인하고 있어요</Text>
        </View>
      ) : !view.hasWallet ? (
        <NoWallet />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 }}
        >
          <View className="rounded-2xl bg-navy px-5 py-5">
            <Text className="font-medium text-[12px]" style={{ color: CARD_SUB_TEXT }}>
              USDC 잔액
            </Text>
            <Text className="mt-1.5 font-bold text-[22px] text-white">{formatUsdc(balance)}</Text>
            <Text className="mt-2 text-[12px]" style={{ color: CARD_SUB_TEXT }}>
              ≈ {formatUsd(balance)} · {t("약 {{text}}", { text: formatWon(usdcToWon(balance)) })}
            </Text>
            <View className="mt-5 flex-row gap-1.5">
              <Pressable
                onPress={() => {
                  // 실제 지갑은 테스트넷이라 카드 충전 대신 무료 테스트 USDC 받기 시트를 연다
                  if (view.live) {
                    setFaucetOpen(true);
                    return;
                  }
                  setChargeKey((prev) => prev + 1);
                  setChargeOpen(true);
                }}
                className="h-10 flex-1 items-center justify-center rounded-[10px] bg-card"
              >
                <Text className="font-bold text-[15px] text-navy">충전하기</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/payment-methods")}
                className="h-10 flex-1 items-center justify-center rounded-[10px] border"
                style={{ borderColor: CARD_SUB_TEXT }}
              >
                <Text className="font-bold text-[15px] text-white">결제 수단 관리</Text>
              </Pressable>
            </View>
          </View>

          <View className="mt-4 flex-row items-center justify-between">
            <Text className="font-bold text-[16px]">거래 기록</Text>
            {allTxs.length > 0 && (
              <SortMenu value={filter} labels={FILTER_LABEL} onChange={setFilter} bold />
            )}
          </View>

          {view.error ? (
            <Pressable onPress={view.refetch} className="items-center pt-10">
              <Text className="text-center text-[13px] text-sub">
                지갑 정보를 불러오지 못했어요 · 눌러서 다시 시도
              </Text>
            </Pressable>
          ) : view.loading ? (
            <Text className="pt-10 text-center text-[13px] text-sub">불러오는 중이에요</Text>
          ) : allTxs.length === 0 ? (
            <EmptyTxs />
          ) : visible.length === 0 ? (
            <Text className="pt-10 text-center text-[13px] text-sub">
              {t("{{label}} 기록이 없어요", { label: t(FILTER_LABEL[filter]) })}
            </Text>
          ) : (
            groupByDate(visible).map((group) => (
              <View key={group.date} className="mt-4">
                <Text className="mb-1 font-medium text-[12px] text-sub">{group.date}</Text>
                {group.items.map((tx) => (
                  <WalletTxRow key={tx.id} tx={tx} onPress={openTx(tx)} />
                ))}
              </View>
            ))
          )}

          <View className="mt-10 rounded-xl border border-line bg-card px-4 py-4">
            <Text className="font-medium text-[12px]">
              {view.live
                ? t(
                    "PIN으로 보호되는 지갑이에요 · Base Sepolia 테스트 USDC · 실제 청구 없음{{gas}} · {{address}}",
                    {
                      gas: view.gasEmpty ? t(" · 가스비용 테스트 ETH가 없어요") : "",
                      address: view.address,
                    },
                  )
                : t("패스키로 보호되는 지갑이에요 · 시드 문구가 없어요 · {{address}}", {
                    address: view.address,
                  })}
            </Text>
          </View>
        </ScrollView>
      )}
      <ChargeSheet key={chargeKey} visible={chargeOpen} onClose={() => setChargeOpen(false)} />
      {view.live && <FaucetSheet visible={faucetOpen} onClose={() => setFaucetOpen(false)} />}
    </SafeAreaView>
  );
}
