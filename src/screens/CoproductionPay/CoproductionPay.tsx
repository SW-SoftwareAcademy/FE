import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PasskeySheet from "@/features/coproduction/components/PasskeySheet";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import { estimateBoarding, toUsdc } from "@/features/coproduction/lib/boardingEstimate";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import type { CoproductionDetail } from "@/features/coproduction/types";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import { useCancelTicket } from "@/features/ticket/hooks/useTicketMutations";
import useTicketQuery, {
  toServerId,
  useTicketPayment,
} from "@/features/ticket/hooks/useTicketQuery";
import { toRemainingLabel } from "@/features/ticket/lib/ticketDate";
import { toEscrowTerms } from "@/features/ticket/lib/toTicket";
import ChargeSheet from "@/features/wallet/components/ChargeSheet";
import FaucetSheet from "@/features/wallet/components/FaucetSheet";
import { CHARGE_MIN } from "@/features/wallet/constants";
import { useWalletStore } from "@/features/wallet/store/walletStore";
import useApproxWon from "@/shared/hooks/useApproxWon";
import { withApprox } from "@/shared/lib/approxWon";
import { useCircleBalanceQuery, useCircleWalletQuery } from "@/features/web3/hooks/useCircleWallet";
import { useEscrowStatusQuery, usePayWithEscrow } from "@/features/web3/hooks/useEscrow";
import {
  checkBalance,
  effectiveDivisor,
  FAUCET_GUIDE,
  requiredUnits,
} from "@/features/web3/lib/paymentBalance";
import { refreshParticipations } from "@/features/web3/lib/watchEscrowPaid";
import { formatUnits, unitsToDisplayNumber } from "@/features/web3/lib/usdcUnits";
import { isCanceled, web3ErrorMessage } from "@/features/web3/lib/web3ErrorMessage";
import { useCircleSessionStore } from "@/features/web3/store/circleSessionStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { tr, useT } from "@/shared/i18n";
import { formatWon } from "@/shared/lib/currency";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import { env, isWeb3Enabled } from "@/shared/lib/env";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className={bold ? "font-bold text-[16px]" : "flex-1 text-[14px] text-sub"}>
        {label}
      </Text>
      <Text className={`font-bold ${bold ? "text-[16px]" : "text-[14px]"}`}>{value}</Text>
    </View>
  );
}

// USDC 결제는 서버 API 범위 밖이라 지갑 내역만 남기는 목업으로 둔다
const payWithUsdcMock = (item: CoproductionDetail, amount: number, ticketId?: string) => {
  useWalletStore.getState().record({
    kind: "payment",
    title: item.title,
    caption: tr("공동제작 결제 · No.{{n}}", { n: item.boardingNumber }),
    amount: -Number(toUsdc(amount)),
    ticketId: ticketId ?? item.id,
  });
  router.back();
};

const NO_SHIP_DATE = "작가가 발송일을 정하면 안전결제를 할 수 있어요";

function PayBody({ detail, ticketId }: { detail: CoproductionDetail; ticketId?: string }) {
  const t = useT();
  const approx = useApproxWon();
  const item = detail;
  const myCountry = useMyCountry();
  const mockWallet = usePaymentMethodStore((state) =>
    state.methods.find((method) => method.kind === "usdc"),
  );
  const [sheet, setSheet] = useState<"passkey" | "cancel" | "charge" | "faucet" | "connect" | null>(
    null,
  );
  const cancel = useCancelTicket();
  const participationId = toServerId(ticketId ?? item.participationId);
  // 실제 지갑(Circle) 안전결제: 지갑 로그인 후 서버 금액으로 예치, 완료는 체인 이벤트로 확인
  const connected = useCircleSessionStore((state) => Boolean(state.userToken));
  const circleWallet = useCircleWalletQuery().data;
  const circleBalance = useCircleBalanceQuery().data;
  const payEscrow = usePayWithEscrow(participationId ?? 0);
  // 시연 서버면 가격의 1/divisor 만 보관하므로 잔액 비교도 그 금액으로 한다
  const escrowDemo = useEscrowStatusQuery(participationId).data?.demo;
  const live = isWeb3Enabled;
  // 발송 기한은 서버 결제 조회 값을 쓴다. 연동 전에는 비어 있을 수 있어 안내만 하고 막지 않는다 (최종 판단은 서버)
  const paymentQuery = useTicketPayment(participationId?.toString());
  const terms = toEscrowTerms(paymentQuery.data);
  // 결제 기한은 공동제작 전체가 아니라 내 결제 기한 (뱃표 상세와 같은 값)
  const ticketQuery = useTicketQuery(participationId?.toString());
  const noShipDate = live && terms.shipDeadlineMissing;
  const liveBalance = circleBalance ? unitsToDisplayNumber(circleBalance.amount) : 0;
  const wallet = live
    ? {
        label: t("USDC 지갑"),
        balance: liveBalance,
        balanceLabel: connected ? `${liveBalance.toFixed(2)} USDC` : t("지갑 연결 필요"),
      }
    : mockWallet;

  const payLive = () => {
    if (participationId === undefined || payEscrow.isPending) return;
    payEscrow.mutate(undefined, {
      onSuccess: () => {
        useToastStore.getState().show("결제를 보냈어요 · 블록체인에서 확인되면 뱃표에 반영돼요");
        void refreshParticipations();
        router.back();
      },
      onError: (error) => {
        if (isCanceled(error)) return;
        useToastStore.getState().show(web3ErrorMessage(error, "결제하지 못했어요"));
      },
    });
  };

  const onPrimary = () => {
    if (live && (!connected || !circleWallet)) return setSheet("connect");
    if (live && !circleBalance) return useToastStore.getState().show("잔액을 확인하고 있어요");
    if (shortfall > 0) {
      return setSheet(live ? "faucet" : "charge");
    }
    if (gasEmpty) {
      return useToastStore
        .getState()
        .show("가스비용 테스트 ETH가 없어요 · Base Sepolia 테스트 ETH를 받은 뒤 결제해 주세요");
    }
    setSheet("passkey");
  };
  const payment = paymentQuery.data;
  // 수량은 결제 조회 값 우선 (없으면 공동제작의 내 수량)
  const quantity = payment?.quantity || item.myQuantity || 0;
  const estimate = estimateBoarding(item, myCountry, quantity, false);

  if (!estimate || !item.boardingNumber || !wallet) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-[14px] text-sub">결제할 공동제작이 아니에요</Text>
      </View>
    );
  }

  const countryLabel = t(estimate.country.label);
  // 묶음 배송비 구간: 서버가 확정한 구간 수량, 없으면 내 수량. 0 이면 개수 문구를 뺀다
  const tierQuantity = payment?.amounts?.shippingTierQuantity || quantity || undefined;
  const myRemaining =
    toRemainingLabel(payment?.paymentDeadline) ??
    ticketQuery.data?.item.remainingLabel ??
    item.remainingLabel;
  // 표시 금액은 회원 표시 통화(서버 displayAmounts), 없으면 원화. 실제 보낼 USDC 는 아래 계산 그대로
  const display = paymentQuery.data?.displayAmounts;
  const shown = (price: Parameters<typeof formatPriceDisplay>[0], won: number) =>
    formatPriceDisplay(price) ?? formatWon(won);
  const totalText = formatPriceDisplay(display?.totalAmount);
  const wonShown = !display?.totalAmount?.currency || display.totalAmount.currency === "KRW";
  const boardedTotal = item.myEstimatedTotal;
  const diff = boardedTotal ? boardedTotal - estimate.total : 0;
  const needUsdc = Number(toUsdc(estimate.total));
  // 실제 지갑: 체인에 보관할 금액(최소 단위)과 wallets/me/balance 를 bigint 로 비교
  const liveRequired = requiredUnits(
    toUsdc(estimate.total),
    effectiveDivisor(escrowDemo, env.web3DemoAmountDivisor),
  );
  const liveCheck = checkBalance({ required: liveRequired, wallet: circleBalance });
  const gasEmpty = live && liveCheck.gasEmpty;
  const shortfall = live
    ? Math.ceil(unitsToDisplayNumber((liveCheck.shortfall ?? 0n).toString()) * 100) / 100
    : Math.max(0, Math.round((needUsdc - (wallet.balance ?? 0)) * 100) / 100);
  const suggestedCharge = Math.max(CHARGE_MIN, Math.ceil(shortfall));

  return (
    <View className="flex-1">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <Text className="mt-2 font-bold text-[17px]">{item.title}</Text>
        <Text className="mt-1 text-[12px] text-sub">
          {t("{{name}} 작가 · {{country}} 배 · {{n}}개", {
            name: item.artistName,
            country: countryLabel,
            n: quantity,
          })}
        </Text>
        <View className="my-5 h-px bg-line" />
        <Text className="font-bold text-[18px]">결제 금액</Text>
        <View className="mt-4 gap-4">
          <Row
            label={t("상품 금액 · {{n}}개 × {{price}}", {
              n: quantity,
              price:
                formatPriceDisplay(display?.unitPrice) ?? item.priceText ?? formatWon(item.price),
            })}
            value={shown(display?.itemAmount, estimate.goods)}
          />
          <Row
            label={`${t("묶음 배송비")}${
              tierQuantity
                ? t(" · {{country}} 배 {{n}}개 구간으로 확정", {
                    country: countryLabel,
                    n: tierQuantity,
                  })
                : ""
            }`}
            value={shown(display?.bundleShippingFee, estimate.bundleFee)}
          />
          <Row
            label={t("{{country}} 국내 배송 (우리 집까지)", { country: countryLabel })}
            value={shown(display?.domesticShippingFee, estimate.domesticFee)}
          />
          <Row label="관세·세금" value={shown(display?.dutiesAndTaxes, estimate.tax)} />
        </View>
        {/* 탑승 때 합계는 원화 기록뿐이라 다른 통화로 보는 회원에겐 비교 문구를 섞지 않는다 */}
        {boardedTotal !== undefined && diff !== 0 && wonShown && tierQuantity && (
          <Text className="mt-3 text-[12px] leading-[19px] text-sub">
            {t(
              diff > 0
                ? "탑승할 때 본 예상 합계 {{before}}보다 {{diff}} 내려갔어요 · {{country}} 배가 {{n}}개 구간에 들어갔어요"
                : "탑승할 때 본 예상 합계 {{before}}보다 {{diff}} 올랐어요 · {{country}} 배가 {{n}}개 구간에 들어갔어요",
              {
                before: formatWon(boardedTotal),
                diff: formatWon(Math.abs(diff)),
                country: countryLabel,
                n: tierQuantity,
              },
            )}
          </Text>
        )}
        <View className="my-5 h-px bg-line" />
        <Row
          label="합계"
          value={totalText ?? withApprox(formatWon(estimate.total), approx(estimate.total))}
          bold
        />
        <View className="mt-10 gap-4">
          <Row
            label="결제 수단"
            value={t("{{label}} · 잔액 {{balance}}", {
              label: t(wallet.label),
              balance: wallet.balanceLabel,
            })}
          />
          <Row
            label="받는 곳"
            value={t("{{country}} 물류센터 → 우리 집", { country: countryLabel })}
          />
          {live && terms.shipDeadlineLabel && (
            <Row
              label="작가 발송 기한"
              value={t("{{date}}까지", { date: terms.shipDeadlineLabel })}
            />
          )}
        </View>
        {noShipDate && (
          <View className="mt-4 rounded-xl bg-[#FDF3EF] px-4 py-3">
            <Text className="font-bold text-[13px] text-terra">{NO_SHIP_DATE}</Text>
            <Text className="mt-1 text-[12px] text-sub">
              발송 기한이 있어야 안전결제로 보관하고 기한이 지나면 환불받을 수 있어요
            </Text>
          </View>
        )}
        {shortfall > 0 && (
          <View className="mt-4 rounded-xl bg-[#FDF3EF] px-4 py-3">
            <Text className="font-bold text-[13px] text-terra">
              {t("잔액이 {{n}} USDC 부족해요", { n: shortfall.toFixed(2) })}
            </Text>
            <Text className="mt-1 text-[12px] text-sub">
              {live
                ? `${t("필요 {{required}} USDC · 잔액 {{balance}} USDC", {
                    required: formatUnits(liveRequired.toString()),
                    balance: formatUnits(circleBalance?.amount ?? "0"),
                  })}\n${t(FAUCET_GUIDE)}`
                : t("필요한 금액 {{n}} USDC · 카드로 충전한 뒤 바로 결제할 수 있어요", {
                    n: needUsdc.toFixed(2),
                  })}
            </Text>
          </View>
        )}
        {gasEmpty && (
          <View className="mt-4 rounded-xl bg-[#FDF3EF] px-4 py-3">
            <Text className="font-bold text-[13px] text-terra">가스비(테스트 ETH)가 없어요</Text>
            <Text className="mt-1 text-[12px] text-sub">
              Base Sepolia 테스트 ETH를 받은 뒤 결제해 주세요
            </Text>
          </View>
        )}
        <Text className="mt-4 text-[12px] text-sub">
          관세·세금이 포함된 금액이에요 · 받을 때 추가 비용이 없어요
        </Text>
        <Text className="mt-3 text-[12px] leading-[19px] text-terra">
          {t("결제 기한까지 {{remaining}}", { remaining: myRemaining })}
          {"\n"}지나면 내 자리가 대기 1번에게 넘어가요
        </Text>
      </ScrollView>
      <View
        className="bg-paper px-4 pt-3"
        style={{
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: -2 },
          elevation: 6,
        }}
      >
        <Pressable
          onPress={onPrimary}
          disabled={payEscrow.isPending}
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
        >
          <Text className="font-bold text-[16px] text-white">
            {payEscrow.isPending
              ? "결제를 보내고 있어요"
              : live && !connected
                ? "지갑 연결하고 결제하기"
                : shortfall > 0
                  ? t("{{action}} · {{n}} USDC 부족", {
                      action: t(live ? "테스트 USDC 받기" : "USDC 충전하기"),
                      n: shortfall.toFixed(2),
                    })
                  : t("USDC로 결제하기 · {{total}}", {
                      total: totalText ?? formatWon(estimate.total),
                    })}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSheet("cancel")}
          className="flex-row items-center justify-center gap-0.5 pb-3 pt-2.5"
        >
          <Text className="text-[13px] text-sub">결제하지 않고 탑승 취소</Text>
          <ChevronRight size={14} color={colors.sub} />
        </Pressable>
      </View>
      <PasskeySheet
        visible={sheet === "passkey"}
        title={item.title}
        amount={estimate.total}
        mode={live ? "circle" : "passkey"}
        onClose={() => setSheet(null)}
        onApprove={() => {
          setSheet(null);
          if (live) payLive();
          else payWithUsdcMock(item, estimate.total, participationId?.toString());
        }}
      />
      {live && <WalletCreateSheet visible={sheet === "connect"} onClose={() => setSheet(null)} />}
      {live && <FaucetSheet visible={sheet === "faucet"} onClose={() => setSheet(null)} />}
      {sheet === "charge" && (
        <ChargeSheet visible suggestedAmount={suggestedCharge} onClose={() => setSheet(null)} />
      )}
      <ConfirmDialog
        visible={sheet === "cancel"}
        title="탑승을 취소할까요?"
        description={"결제하지 않고 취소하면\n내 자리는 대기 1번에게 넘어가요"}
        confirmLabel="탑승 취소하기"
        onCancel={() => setSheet(null)}
        onConfirm={() => {
          setSheet(null);
          if (participationId === undefined) {
            useToastStore.getState().show("뱃표 정보를 불러오지 못했어요");
            return;
          }
          if (cancel.isPending) return;
          cancel.mutate({ participationId }, { onSuccess: () => router.back() });
        }}
      />
    </View>
  );
}

export default function CoproductionPay() {
  const { coproductionId = "", participationId } = useLocalSearchParams<{
    coproductionId: string;
    participationId?: string;
  }>();
  const { data, isPending } = useCoproductionQuery(coproductionId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="결제" />
      {isPending ? (
        <View className="gap-3 px-5 pt-3">
          <Skeleton width={160} height={16} />
          <Skeleton height={200} radius={12} />
        </View>
      ) : data ? (
        <PayBody detail={data} ticketId={participationId} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">공동제작을 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
