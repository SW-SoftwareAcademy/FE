import { Payment } from "@portone/react-native-sdk";
import { router, useLocalSearchParams } from "expo-router";
import { type ComponentProps, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BuyerNameSheet from "@/features/ticket/components/BuyerNameSheet";
import useCardCheckout, {
  type CardCheckout,
  type CheckoutResult,
  type CheckoutState,
} from "@/features/ticket/hooks/useCardCheckout";
import { toServerId, useTicketPayment } from "@/features/ticket/hooks/useTicketQuery";
import { formatCharge } from "@/features/ticket/lib/cardCharge";
import { toCheckoutGate } from "@/features/ticket/lib/checkoutGate";
import { toDeadlineLabel } from "@/features/ticket/lib/ticketDate";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { useGetMe } from "@/shared/api/generated/member/member";
import type { TicketPaymentDetails } from "@/shared/api/generated/model";
import { STALE_TIME } from "@/shared/api/queryClient";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import CenterButton from "@/shared/components/ui/CenterButton";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import useApproxWon from "@/shared/hooks/useApproxWon";
import { withApprox } from "@/shared/lib/approxWon";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import { paymentConfig } from "@/shared/lib/payment";
import { useToastStore } from "@/shared/stores/toastStore";

type PortOneRequest = ComponentProps<typeof Payment>["request"];

const APP_SCHEME = "jogakbo://";

// 결제창을 다시 열 수 없는 상태의 안내
const STATE_NOTICE: Partial<Record<CheckoutState, string>> = {
  WAITING: "카드 승인을 확인하고 있어요 · 잠시 뒤 다시 확인해 주세요",
  REVIEW_REQUIRED: "결제 확인이 필요해 살펴보고 있어요 · 확인되면 알려드릴게요",
  PAID: "결제를 마쳤어요",
  EXPIRED: "결제 기한이 지났어요",
  REFUNDED: "결제한 금액을 모두 돌려드렸어요",
  CANCELLED: "카드 승인이 취소됐어요",
};

const RESULT_TOAST: Partial<Record<CheckoutState, string>> = {
  PAID: "결제했어요",
  WAITING: "카드 승인을 확인하고 있어요 · 잠시 뒤 다시 확인해 주세요",
  FAILED: "카드 결제가 안 됐어요 · 다시 시도해 주세요",
  REVIEW_REQUIRED: "결제 확인이 필요해요 · 확인되면 알려드릴게요",
  EXPIRED: "결제 기한이 지났어요",
};

const toast = (message: string) => useToastStore.getState().show(message);

// 마지막 카드 결제 실패 (생성 타입 Failure 는 이름이 겹친 모집 실패 스키마라 Notion 명세 기준으로 읽는다)
interface PaymentFailure {
  failureCode?: string | null;
  failureMessage?: string | null;
  reason?: string | null;
}

const toFailureMessage = (failure?: TicketPaymentDetails["lastFailure"]) => {
  const { failureMessage, reason } = (failure ?? {}) as PaymentFailure;
  return failureMessage || reason || undefined;
};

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

function CheckoutBody({
  participationId,
  payment,
}: {
  participationId: number;
  payment: TicketPaymentDetails;
}) {
  const t = useT();
  const approx = useApproxWon();
  const { start, finish, isPending } = useCardCheckout(participationId);
  const { data: me } = useGetMe({ query: { staleTime: STALE_TIME.long } });
  const [checkout, setCheckout] = useState<CardCheckout | null>(null);
  const [open, setOpen] = useState(false);
  // 카드 명의자 이름: 이 화면에서만 기억한다 (다시 결제할 때 채워 둠, 저장하지 않음)
  const [buyerName, setBuyerName] = useState("");
  const [askName, setAskName] = useState(false);
  const { amounts, project, checkoutState, displayAmounts } = payment;
  const country = t(COUNTRY_LABEL[payment.countryCode as CountryCode] ?? payment.countryCode ?? "");
  const pg = checkout?.pgPayment;
  const charge = pg
    ? formatCharge(pg.totalAmount, pg.currency)
    : formatCharge(payment.charge?.amountMinor, payment.charge?.currency);
  // 승인 확인 중(REVIEW_REQUIRED 등)은 재청구를 막고 다시 확인만 하게 한다 (뱃표 상세와 같은 기준)
  const gate = toCheckoutGate(payment);
  const takenDown = project?.status === "TAKEN_DOWN";
  const blocked = !gate.canPay || takenDown;
  const recheckable = gate.reviewing && !takenDown && payment.paymentId !== undefined;
  // 표시 금액은 회원 표시 통화(서버 displayAmounts), 없으면 원화. 실제 청구액은 아래 '카드 청구 금액'
  const shown = (display: Parameters<typeof formatPriceDisplay>[0], won?: number) =>
    formatPriceDisplay(display) ?? formatWon(won ?? 0);
  const notice = checkoutState ? STATE_NOTICE[checkoutState] : undefined;
  const failedReason =
    checkoutState === "FAILED" ? toFailureMessage(payment.lastFailure) : undefined;
  const deadline = toDeadlineLabel(checkout?.paymentDeadline ?? payment.paymentDeadline);

  const handleResult = ({ state, launched, projectId }: CheckoutResult) => {
    toast((state && RESULT_TOAST[state]) ?? "결제 상태를 확인하지 못했어요");
    if (state !== "PAID") return;
    if (launched && projectId !== undefined) {
      router.replace({
        pathname: "/coproductions/launch/[coproductionId]",
        params: { coproductionId: String(projectId) },
      });
      return;
    }
    goBack();
  };

  const prepare = async () => {
    try {
      const result = await start();
      if (!result?.pgPayment?.paymentId || result.paymentId === undefined) {
        toast("결제창을 준비하지 못했어요. 잠시 뒤 다시 시도해 주세요");
        return;
      }
      setCheckout(result);
    } catch (error) {
      toast(getApiErrorMessage(error, "결제창을 준비하지 못했어요. 잠시 뒤 다시 시도해 주세요"));
    }
  };

  // 승인 확인 중: 새 주문을 만들지 않고 기존 결제의 완료 확인만 다시 요청한다
  const recheck = async () => {
    if (payment.paymentId === undefined) return;
    try {
      handleResult(await finish(payment.paymentId));
    } catch (error) {
      toast(getApiErrorMessage(error, "결제 결과를 확인하지 못했어요. 잠시 뒤 다시 확인해 주세요"));
    }
  };

  // 결제창이 닫히면 성공·실패와 상관없이 서버에서 최종 상태를 확인한다
  const confirm = async () => {
    setOpen(false);
    if (checkout?.paymentId === undefined) return;
    try {
      handleResult(await finish(checkout.paymentId));
    } catch (error) {
      toast(
        getApiErrorMessage(error, "결제 결과를 확인하지 못했어요. 뱃표에서 다시 확인해 주세요"),
      );
    }
  };

  // 결제창 상품명: 결제 준비 응답의 주문명 (빈 값이면 결제 정보 → 공동제작 이름 순)
  const orderName = pg?.orderName || payment.pgPayment?.orderName || project?.title || "";
  const request: PortOneRequest | undefined = pg?.paymentId
    ? {
        storeId: pg.storeId ?? paymentConfig.storeId,
        channelKey: pg.channelKey ?? paymentConfig.channelKey,
        paymentId: pg.paymentId,
        orderName,
        totalAmount: pg.totalAmount ?? 0,
        // 엑심베이 결제창 상품명 칸은 상품 정보로 채운다 (주문 한 건 = 청구 금액 그대로)
        products: [{ id: pg.paymentId, name: orderName, amount: pg.totalAmount ?? 0, quantity: 1 }],
        currency: pg.currency ?? "USD",
        // 엑심베이 결제창 언어 (회원 국가 기준: KR=한국어, JP=일본어, 그 외=영어)
        locale: pg.locale,
        payMethod: "CARD",
        appScheme: APP_SCHEME,
        // 엑심베이는 구매자 실명·이메일 필수 (실명은 결제 직전에 직접 받는다)
        customer: { fullName: buyerName, email: me?.email },
      }
    : undefined;

  const buttonLabel = (() => {
    if (isPending) return "확인하고 있어요";
    if (recheckable) return "결제 상태 다시 확인하기";
    if (blocked) return notice ?? "지금은 결제할 수 없어요";
    if (pg) return t("{{charge}} 카드로 결제하기", { charge: charge ?? "" });
    return checkoutState === "FAILED" ? "다시 결제하기" : "결제창 열기";
  })();

  return (
    <View className="flex-1">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <Text className="mt-2 font-bold text-[17px]">{project?.title}</Text>
        <Text className="mt-1 text-[12px] text-sub">
          {t("{{name}} 작가 · {{country}} 배 · {{n}}개", {
            name: project?.artistName ?? "",
            country,
            n: payment.quantity ?? 0,
          })}
        </Text>
        <View className="my-5 h-px bg-line" />
        <Text className="font-bold text-[18px]">결제 금액</Text>
        {amounts && (
          <View className="mt-4 gap-4">
            <Row label="상품 금액" value={shown(displayAmounts?.itemAmount, amounts.itemAmount)} />
            <Row
              label={`${t("묶음 배송비")}${
                amounts.shippingTierQuantity
                  ? t(" · {{country}} 배 {{n}}개 구간으로 확정", {
                      country,
                      n: amounts.shippingTierQuantity,
                    })
                  : ""
              }`}
              value={shown(displayAmounts?.bundleShippingFee, amounts.bundleShippingFee)}
            />
            <Row
              label={t("{{country}} 국내 배송 (우리 집까지)", { country })}
              value={shown(displayAmounts?.domesticShippingFee, amounts.domesticShippingFee)}
            />
            <Row
              label="관세·세금"
              value={shown(displayAmounts?.dutiesAndTaxes, amounts.dutiesAndTaxes)}
            />
          </View>
        )}
        <View className="my-5 h-px bg-line" />
        <Row
          label="합계"
          value={
            formatPriceDisplay(displayAmounts?.totalAmount) ??
            withApprox(
              formatWon(amounts?.totalAmount ?? 0),
              approx(amounts?.totalAmount ?? 0, amounts?.totalAmountUsd),
            )
          }
          bold
        />
        {charge && (
          <View className="mt-4">
            <Row label="실제 카드 청구 금액" value={charge} />
          </View>
        )}
        <Text className="mt-4 text-[12px] text-sub">
          관세·세금이 포함된 금액이에요 · 카드 번호는 결제창에서 입력해요
        </Text>
        {deadline && (
          <Text className="mt-3 text-[12px] leading-[19px] text-terra">
            {t("{{deadline}}까지 결제해 주세요", { deadline })}
            {"\n"}지나면 내 자리가 대기 1번에게 넘어가요
          </Text>
        )}
        {(failedReason || (blocked && notice)) && (
          <View className="mt-4 rounded-xl bg-[#FDF3EF] px-4 py-3">
            <Text className="font-bold text-[13px] text-terra">
              {failedReason
                ? t("지난 결제가 안 됐어요 · {{reason}}", { reason: failedReason })
                : notice}
            </Text>
          </View>
        )}
      </ScrollView>
      <View className="border-t border-line bg-paper px-4 pb-3 pt-3">
        <Pressable
          onPress={() => (recheckable ? recheck() : pg ? setAskName(true) : prepare())}
          disabled={(blocked && !recheckable) || isPending || open || askName}
          className={`h-[52px] items-center justify-center rounded-[10px] ${
            (blocked && !recheckable) || isPending
              ? "bg-[#E5E5E5]"
              : "bg-navy active:bg-navy-pressed"
          }`}
        >
          <Text
            className={`font-bold text-[16px] ${
              (blocked && !recheckable) || isPending ? "text-sub" : "text-white"
            }`}
          >
            {buttonLabel}
          </Text>
        </Pressable>
      </View>
      {askName && (
        <BuyerNameSheet
          visible
          initialName={buyerName}
          onClose={() => setAskName(false)}
          onConfirm={(name) => {
            setBuyerName(name);
            setAskName(false);
            setOpen(true);
          }}
        />
      )}
      {open && request && buyerName && (
        <View style={StyleSheet.absoluteFill} className="bg-paper">
          <Payment
            request={request}
            onComplete={confirm}
            onError={(error) => {
              setOpen(false);
              toast(error.message || "결제창을 열지 못했어요. 잠시 뒤 다시 시도해 주세요");
            }}
          />
        </View>
      )}
    </View>
  );
}

export default function TicketCheckout() {
  const { ticketId = "" } = useLocalSearchParams<{ ticketId: string }>();
  const participationId = toServerId(ticketId);
  const { data, isPending, isError, refetch } = useTicketPayment(ticketId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="카드 결제" />
      {participationId === undefined ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">뱃표를 찾을 수 없어요</Text>
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-[14px] text-sub">결제 정보를 불러오지 못했어요</Text>
          <CenterButton label="다시 시도" className="mt-4" onPress={() => refetch()} />
        </View>
      ) : isPending || !data ? (
        <View className="gap-3 px-5 pt-3">
          <Skeleton width={160} height={16} />
          <Skeleton height={200} radius={12} />
        </View>
      ) : (
        <CheckoutBody participationId={participationId} payment={data} />
      )}
    </SafeAreaView>
  );
}
