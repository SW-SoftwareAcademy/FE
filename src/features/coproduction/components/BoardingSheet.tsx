import { Bell, Check, ChevronRight, Plus } from "lucide-react-native";
import { useState } from "react";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import QuantityStepper from "@/features/coproduction/components/QuantityStepper";
import useBoardingQuote from "@/features/coproduction/hooks/useBoardingQuote";
import { estimateBoarding } from "@/features/coproduction/lib/boardingEstimate";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import type {
  CoproductionDetail,
  PaymentMethod,
  PaymentMethodId,
} from "@/features/coproduction/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { useNotificationStore } from "@/shared/stores/notificationStore";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";
import useApproxWon from "@/shared/hooks/useApproxWon";
import useSyncWalletMethod from "@/features/wallet/hooks/useSyncWalletMethod";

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

const getFooter = (mode: BoardingSheetMode, kind: "card" | "usdc") => {
  if (mode === "waitlist") {
    return kind === "card"
      ? "대기는 무료예요 · 자리가 나면 알림을 받고 24시간 안에 결제해요"
      : "대기는 무료예요 · 자리가 나면 알림을 받고 24시간 안에 결제해요";
  }

  return kind === "card"
    ? "지금은 무료예요 · 목표 금액이 모이면 결제가 열려요\n알림을 받으면 24시간 안에 결제해 주세요"
    : "지금은 무료예요 · 목표 금액이 모이면 알림을 받고 24시간 안에 결제해요";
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
  const t = useT();
  const enable = useNotificationStore((state) => state.enable);

  return (
    <View className="mt-4 flex-row items-center rounded-xl border border-terra bg-card px-4 py-3">
      <Bell size={16} color={colors.terra} fill={colors.terra} />
      <Text className="ml-3 flex-1 font-medium text-[13px] leading-[20px]">
        {t("결제 알림을 받으려면\n알림을 켜 주세요")}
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
  methods,
  selectedId,
  onConfirm,
  onAddCard,
}: {
  item: CoproductionDetail;
  methods: PaymentMethod[];
  selectedId?: PaymentMethodId;
  onConfirm: (id?: PaymentMethodId) => void;
  onAddCard: () => void;
}) {
  const t = useT();
  const [pendingId, setPendingId] = useState(selectedId);

  return (
    <View>
      <Text className="font-bold text-[20px]">결제 수단</Text>
      <View className="mt-5 gap-1">
        {methods.map((method) => {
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
                    ? t("목표 금액이 모이면 알림 후 24시간 안에 직접 결제")
                    : t("잔액 {{balance}} · 결제 알림 후 24시간 안에 직접 결제", {
                        balance: method.balanceLabel,
                      })}
                </Text>
              </View>
              {selected && <Check size={18} color={colors.navy} />}
            </Pressable>
          );
        })}
        <Pressable onPress={onAddCard} className="flex-row items-center gap-2 px-4 py-4">
          <Plus size={16} color={colors.navy} />
          <Text className="font-medium text-[14px] text-navy">새 카드 등록</Text>
        </Pressable>
      </View>
      <Text className="mt-2 text-[12px] text-sub">USDC는 미국·일본·필리핀에서만 쓸 수 있어요</Text>
      <Pressable
        onPress={() => onConfirm(pendingId)}
        className="mt-6 h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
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
  const t = useT();
  const approx = useApproxWon();
  const isWaitlist = mode === "waitlist";
  const title = isWaitlist ? "대기 탑승하기" : "탑승하기";
  const [quantity, setQuantity] = useState(0);
  const [view, setView] = useState<"form" | "payment">("form");
  // 이미 만든 실제 지갑을 결제 수단에 넣는다
  useSyncWalletMethod();
  const { methods, defaultCardId } = usePaymentMethodStore();
  const [chosenId, setChosenId] = useState<PaymentMethodId>();
  const notificationEnabled = useNotificationStore((state) => state.enabled);
  const memberCountry = useMyCountry();
  const myCountry = item.shippingCountries.find((country) => country.isMine)?.code ?? memberCountry;
  const estimate = estimateBoarding(item, myCountry, quantity, !isWaitlist);
  // 서버 견적이 오면 그 금액을, 오기 전·실패 시에는 화면 계산값을 보여 준다
  const { data: quote, isFetching: quoteLoading } = useBoardingQuote(item.id, quantity, visible);
  const paymentMethod =
    methods.find((method) => method.id === chosenId) ??
    methods.find((method) => method.id === defaultCardId) ??
    methods[0];
  const reachedMax = quantity >= item.maxPerPerson;
  const hasQuantity = quantity > 0;
  const canConfirm = hasQuantity && paymentMethod !== undefined;

  if (!estimate) return null;

  // 지금 고른 수량의 견적만 쓴다 (수량을 바꾸는 동안 앞 수량 견적이 남아 있으면 화면 계산값으로)
  const fresh =
    quote && (quote.quantity === undefined || quote.quantity === quantity) ? quote : undefined;
  const amounts = fresh ?? estimate;
  // 새 수량 견적을 받는 중이면 통화가 섞이지 않게 금액을 잠깐 비워 둔다
  const waitingQuote = hasQuantity && !fresh && quoteLoading;
  // 표시 금액은 회원 표시 통화(서버 displayAmounts), 없는 항목만 원화
  const texts = fresh?.texts ?? {};
  // 개당 묶음 배송비: 서버 견적 → 상세의 나라별 값 → 원화 순으로 표시 통화 문구를 쓴다
  // 견적이 없을 때(실패 등)는 화면 계산값이 모두 원화라 개당 배송비도 원화로 맞춘다
  const perUnitFeeText = fresh
    ? (fresh.perUnitFeeText ?? formatWon(fresh.perUnitFee ?? estimate.perUnitFee))
    : formatWon(estimate.perUnitFee);
  const nextTier = fresh?.nextTierQuantity
    ? {
        n: fresh.nextTierQuantity,
        fee: fresh.nextTierFeeText ?? formatWon(fresh.nextTierFeePerUnit ?? 0),
      }
    : estimate.nextTier
      ? { n: estimate.nextTier.minQuantity, fee: formatWon(estimate.nextTier.fee) }
      : undefined;
  const waitingCount = item.waitingCount ?? 0;
  const myWaitNumber = fresh?.expectedWaitingNumber ?? waitingCount + 1;
  const tierHint = isWaitlist
    ? t("지금 대기 {{count}}명 · 내 순서는 {{n}}번이에요", { count: waitingCount, n: myWaitNumber })
    : nextTier
      ? t("{{n}}개가 모이면 묶음 배송비가 개당 {{fee}}으로 내려가요", nextTier)
      : estimate.currentTier.minQuantity > 0
        ? t("{{country}} 배가 {{n}}개 구간이라 개당 {{fee}}이에요", {
            country: t(estimate.country.label),
            n: estimate.currentTier.minQuantity,
            fee: perUnitFeeText,
          })
        : t("{{country}} 배는 개당 묶음 배송비가 {{fee}}이에요", {
            country: t(estimate.country.label),
            fee: perUnitFeeText,
          });
  const amount = (value: number, text?: string) =>
    hasQuantity && !waitingQuote ? (text ?? formatWon(value)) : "—";
  const approxTotal = fresh?.approxTotal ?? approx(amounts.total, fresh?.totalUsd);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      {view === "payment" ? (
        <PaymentMethodView
          item={item}
          methods={methods}
          selectedId={paymentMethod?.id}
          onConfirm={(id) => {
            setChosenId(id);
            setView("form");
          }}
          onAddCard={() => {
            setView("form");
            onClose();
            router.push("/payment-methods/card");
          }}
        />
      ) : (
        <View>
          <Text className="font-bold text-[20px]">{title}</Text>
          <View className="mt-5 flex-row items-center justify-between">
            <Text className="text-[15px] text-sub">도착 나라</Text>
            <Text className="font-bold text-[15px]">
              {t("{{country}} · 현재 내 위치", { country: t(COUNTRY_LABEL[myCountry]) })}
            </Text>
          </View>
          <View className="mt-4 flex-row items-start justify-between">
            <View className="pt-1">
              <Text className="text-[15px] text-sub">수량</Text>
              <Text className="mt-1 text-[12px] text-sub">
                {t("1인 최대 {{n}}개", { n: item.maxPerPerson })}
              </Text>
            </View>
            <View className="items-end">
              <QuantityStepper value={quantity} max={item.maxPerPerson} onChange={setQuantity} />
              {reachedMax && (
                <Text className="mt-1.5 font-medium text-[13px] text-terra">
                  {t("1인 최대 수량은 {{n}}개까지예요", { n: item.maxPerPerson })}
                </Text>
              )}
            </View>
          </View>
          <View className="mt-5 gap-4 rounded-2xl bg-tint px-[18px] py-[18px]">
            <SummaryRow
              label={hasQuantity ? t("상품 금액 ({{n}}개)", { n: quantity }) : "상품 금액"}
              value={amount(amounts.goods, texts.goods)}
            />
            <SummaryRow
              label="묶음 배송비"
              caption={t("{{country}} 배 {{n}}개 · 개당 {{fee}}", {
                country: t(estimate.country.label),
                // 선택 수량 (서버 shipping.countryQuantity 는 나라 전체 누적이라 쓰지 않는다)
                n: quantity,
                fee: perUnitFeeText,
              })}
              value={amount(amounts.bundleFee, texts.bundleFee)}
            />
            <SummaryRow label="국내 배송" value={amount(amounts.domesticFee, texts.domesticFee)} />
            <SummaryRow label="관세·세금" value={amount(amounts.tax, texts.tax)} />
            <View className="mt-2 flex-row items-center justify-between">
              <Text className="font-bold text-[15px]">
                {isWaitlist ? "자리가 나면 낼 금액" : "예상 합계"}
              </Text>
              {hasQuantity ? (
                <View className="items-end">
                  <Text className="font-bold text-[22px]">
                    {amount(amounts.total, texts.total)}
                  </Text>
                  {/* 표시 통화 합계를 보여 주면 참고 금액은 따로 붙이지 않는다 */}
                  {!texts.total && !waitingQuote && approxTotal && (
                    <Text className="text-[12px] text-sub">{approxTotal}</Text>
                  )}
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
            accessibilityLabel={t("결제 수단 바꾸기")}
          >
            <Text className="text-[15px] text-sub">결제 수단</Text>
            <View className="flex-row items-center gap-1">
              <Text className={`font-bold text-[15px] ${paymentMethod ? "text-ink" : "text-navy"}`}>
                {paymentMethod?.label ?? "결제 수단 등록하기"}
              </Text>
              <ChevronRight size={18} color={colors.ink} />
            </View>
          </Pressable>
          {!notificationEnabled && <NotificationBanner />}
          <Pressable
            onPress={() =>
              paymentMethod &&
              onConfirm({
                quantity,
                paymentMethodId: paymentMethod.id,
                estimatedTotal: amounts.total,
              })
            }
            disabled={!canConfirm}
            className={`mt-5 h-[52px] items-center justify-center rounded-[10px] ${
              canConfirm ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"
            }`}
          >
            <Text className={`font-bold text-[16px] ${canConfirm ? "text-white" : "text-ink"}`}>
              {title}
            </Text>
          </Pressable>
          <Text className="mt-3 text-center text-[12px] text-sub">
            {paymentMethod
              ? getFooter(mode, paymentMethod.kind)
              : "탑승하려면 결제 수단을 먼저 등록해 주세요"}
          </Text>
        </View>
      )}
    </BottomSheet>
  );
}
