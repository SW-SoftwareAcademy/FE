import { Bell, Check, ChevronRight, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import {
  DEFAULT_PAYMENT_METHOD_ID,
  PAYMENT_METHODS,
} from "@/features/coproduction/api/paymentMethodMock";
import QuantityStepper from "@/features/coproduction/components/QuantityStepper";
import { estimateBoarding, toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import type { CoproductionDetail, PaymentMethodId } from "@/features/coproduction/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { useNotificationStore } from "@/shared/stores/notificationStore";
import { colors } from "@/shared/theme/colors";

export interface BoardingInput {
  quantity: number;
  paymentMethodId: PaymentMethodId;
  estimatedTotal: number;
}

export type BoardingSheetMode = "boarding" | "waitlist";

interface BoardingSheetProps {
  visible: boolean;
  item: CoproductionDetail;
  mode?: BoardingSheetMode;
  onClose: () => void;
  onConfirm: (input: BoardingInput) => void;
}

const getFooter = (mode: BoardingSheetMode, kind: "card" | "usdc", goalQuantity: number) => {
  if (mode === "waitlist") {
    return kind === "card"
      ? "대기는 무료예요 · 자리가 나면 등록한 카드로 자동 결제돼요"
      : "대기는 무료예요 · 자리가 나면 알림을 받고 24시간 안에 결제해요";
  }

  return kind === "card"
    ? `지금은 무료예요 · ${goalQuantity}개가 모이면 등록한 카드로 자동 결제돼요`
    : `지금은 무료예요 · ${goalQuantity}개가 모이면 알림을 받고 48시간 안에 결제해요`;
};

function SummaryRow({ label, caption, value }: { label: string; caption?: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between">
      <View>
        <Text className="text-[14px] text-sub">{label}</Text>
        {caption && <Text className="mt-1 text-[12px] text-sub">{caption}</Text>}
      </View>
      <Text className="font-medium text-[14px]">{value}</Text>
    </View>
  );
}

function NotificationBanner() {
  const enable = useNotificationStore((state) => state.enable);

  return (
    <View className="mt-4 flex-row items-center rounded-xl border border-terra bg-card px-4 py-3">
      <Bell size={16} color={colors.terra} fill={colors.terra} />
      <Text className="ml-3 flex-1 font-medium text-[13px] leading-[20px]">
        결제 알림을 받으려면{"\n"}알림을 켜 주세요
      </Text>
      <Pressable
        onPress={enable}
        className="h-8 items-center justify-center rounded-full bg-terra px-4"
      >
        <Text className="font-bold text-[13px] text-white">알림 켜기</Text>
      </Pressable>
    </View>
  );
}

function PaymentMethodView({
  item,
  selectedId,
  onConfirm,
}: {
  item: CoproductionDetail;
  selectedId: PaymentMethodId;
  onConfirm: (id: PaymentMethodId) => void;
}) {
  const [pendingId, setPendingId] = useState(selectedId);

  return (
    <View>
      <Text className="font-bold text-[20px]">결제 수단</Text>
      <View className="mt-5 gap-1">
        {PAYMENT_METHODS.map((method) => {
          const selected = method.id === pendingId;

          return (
            <Pressable
              key={method.id}
              onPress={() => setPendingId(method.id)}
              className={`flex-row items-center rounded-xl px-4 py-4 ${selected ? "bg-tint" : ""}`}
              accessibilityState={{ selected }}
            >
              <View className="flex-1">
                <Text className="font-bold text-[15px]">{method.label}</Text>
                <Text className="mt-1 text-[12px] text-sub">
                  {method.kind === "card"
                    ? `${item.goalQuantity}개가 모이면 자동으로 결제돼요`
                    : `잔액 ${method.balanceLabel} · 결제 알림 후 48시간 안에 직접 결제`}
                </Text>
              </View>
              {selected && <Check size={18} color={colors.navy} />}
            </Pressable>
          );
        })}
        <View className="flex-row items-center gap-2 px-4 py-4">
          <Plus size={16} color={colors.navy} />
          <Text className="font-medium text-[14px] text-navy">새 카드 등록</Text>
        </View>
      </View>
      <Text className="mt-2 text-[12px] text-sub">USDC는 미국·일본·필리핀에서만 쓸 수 있어요</Text>
      <Pressable
        onPress={() => onConfirm(pendingId)}
        className="mt-6 h-[52px] items-center justify-center rounded-[10px] bg-navy"
      >
        <Text className="font-bold text-[16px] text-white">확인</Text>
      </Pressable>
    </View>
  );
}

export default function BoardingSheet({
  visible,
  item,
  mode = "boarding",
  onClose,
  onConfirm,
}: BoardingSheetProps) {
  const isWaitlist = mode === "waitlist";
  const title = isWaitlist ? "대기 탑승하기" : "탑승하기";
  const [quantity, setQuantity] = useState(0);
  const [view, setView] = useState<"form" | "payment">("form");
  const [paymentMethodId, setPaymentMethodId] =
    useState<PaymentMethodId>(DEFAULT_PAYMENT_METHOD_ID);
  const notificationEnabled = useNotificationStore((state) => state.enabled);
  const estimate = estimateBoarding(item, MY_COUNTRY, quantity, !isWaitlist);
  const paymentMethod = PAYMENT_METHODS.find((method) => method.id === paymentMethodId);
  const reachedMax = quantity >= item.maxPerPerson;
  const hasQuantity = quantity > 0;

  if (!estimate || !paymentMethod) return null;

  const waitingCount = item.waitingCount ?? 0;
  const tierHint = isWaitlist
    ? `지금 대기 ${waitingCount}명 · 내 순서는 ${waitingCount + 1}번이에요`
    : estimate.nextTier
      ? `${estimate.nextTier.minQuantity}개가 모이면 묶음 배송비가 개당 ${formatWon(estimate.nextTier.fee)}으로 내려가요`
      : `${estimate.country.label} 배가 ${estimate.currentTier.minQuantity}개 구간이라 개당 ${formatWon(estimate.perUnitFee)}이에요`;
  const amount = (value: number) => (hasQuantity ? formatWon(value) : "—");

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      {view === "payment" ? (
        <PaymentMethodView
          item={item}
          selectedId={paymentMethodId}
          onConfirm={(id) => {
            setPaymentMethodId(id);
            setView("form");
          }}
        />
      ) : (
        <View>
          <Text className="font-bold text-[20px]">{title}</Text>
          <View className="mt-5 flex-row items-center justify-between">
            <Text className="text-[15px] text-sub">도착 나라</Text>
            <Text className="font-bold text-[15px]">
              {COUNTRY_LABEL[MY_COUNTRY]} · 현재 내 위치
            </Text>
          </View>
          <View className="mt-4 flex-row items-start justify-between">
            <View className="pt-1">
              <Text className="text-[15px] text-sub">수량</Text>
              <Text className="mt-1 text-[12px] text-sub">1인 최대 {item.maxPerPerson}개</Text>
            </View>
            <View className="items-end">
              <QuantityStepper value={quantity} max={item.maxPerPerson} onChange={setQuantity} />
              {reachedMax && (
                <Text className="mt-1.5 font-medium text-[13px] text-terra">
                  1인 최대 수량은 {item.maxPerPerson}개까지예요
                </Text>
              )}
            </View>
          </View>
          <View className="mt-5 gap-4 rounded-2xl bg-tint px-[18px] py-[18px]">
            <SummaryRow
              label={hasQuantity ? `상품 금액 (${quantity}개)` : "상품 금액"}
              value={amount(estimate.goods)}
            />
            <SummaryRow
              label="묶음 배송비"
              caption={`${estimate.country.label} 배 ${estimate.boatQuantity}개 · 개당 ${formatWon(estimate.perUnitFee)}`}
              value={amount(estimate.bundleFee)}
            />
            <SummaryRow label="국내 배송" value={amount(estimate.domesticFee)} />
            <SummaryRow label="관세·세금" value={amount(estimate.tax)} />
            <View className="mt-2 flex-row items-center justify-between">
              <Text className="font-bold text-[15px]">
                {isWaitlist ? "자리가 나면 낼 금액" : "예상 합계"}
              </Text>
              {hasQuantity ? (
                <View className="items-end">
                  <Text className="font-bold text-[22px]">{formatWon(estimate.total)}</Text>
                  <Text className="text-[12px] text-sub">{toApproxUsd(estimate.total)}</Text>
                </View>
              ) : (
                <Text className="text-[14px] text-sub">수량을 골라 주세요</Text>
              )}
            </View>
          </View>
          <Text className="mt-3 text-[12px] text-sub">{tierHint}</Text>
          <Pressable
            onPress={() => setView("payment")}
            className="mt-5 flex-row items-center justify-between"
            accessibilityLabel="결제 수단 바꾸기"
          >
            <Text className="text-[15px] text-sub">결제 수단</Text>
            <View className="flex-row items-center gap-1">
              <Text className="font-bold text-[15px]">{paymentMethod.label}</Text>
              <ChevronRight size={18} color={colors.ink} />
            </View>
          </Pressable>
          {!notificationEnabled && <NotificationBanner />}
          <Pressable
            onPress={() => onConfirm({ quantity, paymentMethodId, estimatedTotal: estimate.total })}
            disabled={!hasQuantity}
            className={`mt-5 h-[52px] items-center justify-center rounded-[10px] ${
              hasQuantity ? "bg-navy" : "bg-[#E5E5E5]"
            }`}
          >
            <Text className={`font-bold text-[16px] ${hasQuantity ? "text-white" : "text-ink"}`}>
              {title}
            </Text>
          </Pressable>
          <Text className="mt-3 text-center text-[12px] text-sub">
            {getFooter(mode, paymentMethod.kind, item.goalQuantity)}
          </Text>
        </View>
      )}
    </BottomSheet>
  );
}
