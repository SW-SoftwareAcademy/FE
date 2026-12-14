import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toServerId } from "@/features/ticket/hooks/useTicketQuery";
import { formatCharge } from "@/features/ticket/lib/cardCharge";
import { toDateTimeLabel } from "@/features/ticket/lib/ticketDate";
import { isApiError } from "@/shared/api/apiError";
import { useGetPaymentReceipt } from "@/shared/api/generated/card-payment/card-payment";
import type { PaymentReceipt as Receipt } from "@/shared/api/generated/model";
import { STALE_TIME } from "@/shared/api/queryClient";
import BackHeader from "@/shared/components/layout/BackHeader";
import CenterButton from "@/shared/components/ui/CenterButton";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { translated } from "@/shared/lib/translation";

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

function ReceiptBody({ receipt }: { receipt: Receipt }) {
  const t = useT();
  const { amounts, charge, method } = receipt;
  const refunded = receipt.paymentStatus === "REFUNDED";
  const country = COUNTRY_LABEL[receipt.countryCode as CountryCode] ?? receipt.countryCode ?? "";
  const card = [method?.brand, method?.last4 ? `•••• ${method.last4}` : undefined]
    .filter(Boolean)
    .join(" ");
  const paidAt = toDateTimeLabel(receipt.paidAt) ?? "-";

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
      <Text className="mt-2 font-bold text-[17px]">
        {translated(receipt.project?.translation, "title", receipt.project?.title)}
      </Text>
      <Text className="mt-1 text-[12px] text-sub">
        {t("{{country}} · {{n}}개", { country: t(country), n: receipt.quantity ?? 0 })} ·{" "}
        {refunded ? "전액 환불" : "결제 완료"}
      </Text>
      <View className="my-5 h-px bg-line" />
      <View className="gap-4">
        <Row label="결제 일시" value={paidAt} />
        <Row label="결제 수단" value={card || "카드"} />
        {/* 포트원에서 확인할 수 없으면 null → 다른 칸처럼 '-' (번호를 만들지 않는다) */}
        <Row label="승인 번호" value={receipt.approvalNumber || "-"} />
      </View>
      {amounts && (
        <>
          <View className="my-5 h-px bg-line" />
          <View className="gap-4">
            <Row
              label={`${t("상품 금액")}${amounts.unitPrice ? ` · ${formatWon(amounts.unitPrice)}` : ""}`}
              value={formatWon(amounts.itemAmount ?? 0)}
            />
            <Row label="묶음 배송비" value={formatWon(amounts.bundleShippingFee ?? 0)} />
            <Row
              label={t("{{country}} 국내 배송", { country: t(country) })}
              value={formatWon(amounts.domesticShippingFee ?? 0)}
            />
            <Row label="관세·세금" value={formatWon(amounts.dutiesAndTaxes ?? 0)} />
            <Row label="합계 (원화 기준)" value={formatWon(amounts.totalAmount ?? 0)} />
          </View>
        </>
      )}
      <View className="my-5 h-px bg-line" />
      <Row
        label="실제 카드 청구 금액"
        value={formatCharge(charge?.amountMinor, charge?.currency) ?? "-"}
        bold
      />
      {refunded && charge?.refundedAmountMinor != null && (
        <View className="mt-3">
          <Row
            label="환불 금액"
            value={formatCharge(charge.refundedAmountMinor, charge.currency) ?? "-"}
          />
        </View>
      )}
    </ScrollView>
  );
}

export default function PaymentReceipt() {
  const { paymentId = "" } = useLocalSearchParams<{ paymentId: string }>();
  const id = toServerId(paymentId);
  const { data, isPending, isError, error, refetch } = useGetPaymentReceipt(id ?? 0, undefined, {
    query: { enabled: id !== undefined, staleTime: STALE_TIME.short },
  });
  // 실제 PG 거래가 없는 결제(시연 결제 등)는 영수증이 없다 (404 PAYMENT404_02)
  const noReceipt = isError && isApiError(error) && error.status === 404;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="카드 영수증" />
      {id === undefined ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">영수증을 찾을 수 없어요</Text>
        </View>
      ) : noReceipt ? (
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-center text-[14px] text-sub">이 결제는 카드 영수증이 없어요</Text>
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-[14px] text-sub">영수증을 불러오지 못했어요</Text>
          <CenterButton label="다시 시도" className="mt-4" onPress={() => refetch()} />
        </View>
      ) : isPending || !data ? (
        <View className="gap-3 px-5 pt-3">
          <Skeleton width={160} height={16} />
          <Skeleton height={240} radius={12} />
        </View>
      ) : (
        <ReceiptBody receipt={data} />
      )}
    </SafeAreaView>
  );
}
