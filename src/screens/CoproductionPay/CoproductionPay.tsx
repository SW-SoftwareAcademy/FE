import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PAYMENT_METHODS } from "@/features/coproduction/api/paymentMethodMock";
import PasskeySheet from "@/features/coproduction/components/PasskeySheet";
import useCompletePayment from "@/features/coproduction/hooks/useCompletePayment";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import useMyBoarding from "@/features/coproduction/hooks/useMyBoarding";
import { estimateBoarding, toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
import type { CoproductionDetail } from "@/features/coproduction/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { MY_COUNTRY } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

const WALLET = PAYMENT_METHODS.find((method) => method.kind === "usdc");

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

function PayBody({ detail }: { detail: CoproductionDetail }) {
  const { item } = useMyBoarding(detail);
  const [sheet, setSheet] = useState<"passkey" | "cancel" | null>(null);
  const cancel = useBoardingStore((state) => state.cancel);
  const completePayment = useCompletePayment();
  const quantity = item.myQuantity ?? 0;
  const estimate = estimateBoarding(item, MY_COUNTRY, quantity, false);

  if (!estimate || !item.boardingNumber || !WALLET) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-[14px] text-sub">결제할 공동제작이 아니에요</Text>
      </View>
    );
  }

  const countryLabel = estimate.country.label;
  const boardedTotal = item.myEstimatedTotal;
  const diff = boardedTotal ? boardedTotal - estimate.total : 0;

  return (
    <View className="flex-1">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <Text className="mt-2 font-bold text-[17px]">{item.title}</Text>
        <Text className="mt-1 text-[12px] text-sub">
          {item.artistName} 작가 · {countryLabel} 배 · {quantity}개
        </Text>
        <View className="my-5 h-px bg-line" />
        <Text className="font-bold text-[18px]">결제 금액</Text>
        <View className="mt-4 gap-4">
          <Row
            label={`상품 금액 · ${quantity}개 × ${formatWon(item.price)}`}
            value={formatWon(estimate.goods)}
          />
          <Row
            label={`묶음 배송비 · ${countryLabel} 배 ${estimate.currentTier.minQuantity}개 구간으로 확정`}
            value={formatWon(estimate.bundleFee)}
          />
          <Row
            label={`${countryLabel} 국내 배송 (우리 집까지)`}
            value={formatWon(estimate.domesticFee)}
          />
          <Row label="관세·세금" value={formatWon(estimate.tax)} />
        </View>
        {boardedTotal !== undefined && diff !== 0 && (
          <Text className="mt-3 text-[12px] leading-[19px] text-sub">
            탑승할 때 본 예상 합계 {formatWon(boardedTotal)}보다 {formatWon(Math.abs(diff))}{" "}
            {diff > 0 ? "내려갔어요" : "올랐어요"} · {countryLabel} 배가{" "}
            {estimate.currentTier.minQuantity}개 구간에 들어갔어요
          </Text>
        )}
        <View className="my-5 h-px bg-line" />
        <Row
          label="합계"
          value={`${formatWon(estimate.total)} · ${toApproxUsd(estimate.total)}`}
          bold
        />
        <View className="mt-10 gap-4">
          <Row label="결제 수단" value={`${WALLET.label} · 잔액 ${WALLET.balanceLabel}`} />
          <Row label="받는 곳" value={`${countryLabel} 물류센터 → 우리 집`} />
        </View>
        <Text className="mt-4 text-[12px] text-sub">
          관세·세금이 포함된 금액이에요 · 받을 때 추가 비용이 없어요
        </Text>
        <Text className="mt-3 text-[12px] leading-[19px] text-terra">
          결제 기한까지 {item.remainingLabel}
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
          onPress={() => setSheet("passkey")}
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy"
        >
          <Text className="font-bold text-[16px] text-white">
            USDC로 결제하기 · {formatWon(estimate.total)}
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
        onClose={() => setSheet(null)}
        onApprove={() => {
          setSheet(null);
          completePayment(item, WALLET.id, estimate.total, "payScreen");
        }}
      />
      <ConfirmDialog
        visible={sheet === "cancel"}
        title="탑승을 취소할까요?"
        description={"결제하지 않고 취소하면\n내 자리는 대기 1번에게 넘어가요"}
        confirmLabel="탑승 취소하기"
        onCancel={() => setSheet(null)}
        onConfirm={() => {
          setSheet(null);
          cancel(item.id);
          router.back();
        }}
      />
    </View>
  );
}

export default function CoproductionPay() {
  const { coproductionId = "" } = useLocalSearchParams<{ coproductionId: string }>();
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
        <PayBody detail={data} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">공동제작을 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
