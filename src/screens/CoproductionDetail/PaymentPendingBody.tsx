import { Image } from "expo-image";
import { router } from "expo-router";
import { Check, CreditCard } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { PAYMENT_METHODS } from "@/features/coproduction/api/paymentMethodMock";
import PaySheet from "@/features/coproduction/components/PaySheet";
import PaymentBoatCard from "@/features/coproduction/components/PaymentBoatCard";
import PaymentHeader from "@/features/coproduction/components/PaymentHeader";
import PaymentItemSummary from "@/features/coproduction/components/PaymentItemSummary";
import useCompletePayment from "@/features/coproduction/hooks/useCompletePayment";
import { estimateBoarding, toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import { type Payment, useBoardingStore } from "@/features/coproduction/store/boardingStore";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import type { CoproductionDetail, PaymentMethodId } from "@/features/coproduction/types";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Text from "@/shared/components/ui/Text";
import { MY_COUNTRY } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { shareMessage } from "@/shared/lib/share";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const PASSENGER = require("@/assets/images/made/detail/boat/passenger-1.webp");

const METHODS_PARAM: Record<string, PaymentMethodId[]> = {
  none: [],
  card: ["card-4821"],
  wallet: ["usdc-wallet"],
};

interface PaymentPendingBodyProps {
  item: CoproductionDetail;
  defaultMethodId?: PaymentMethodId;
  methodsParam?: string;
  cardFailed?: boolean;
  payment?: Payment | null;
}

const formatShortDate = (iso: string) => `${Number(iso.slice(5, 7))}.${Number(iso.slice(8, 10))}`;

function PaidTicket({
  item,
  amount,
  payment,
}: {
  item: CoproductionDetail;
  amount: number;
  payment?: Payment | null;
}) {
  const method = PAYMENT_METHODS.find(({ id }) => id === payment?.paymentMethodId);
  const methodLabel = method?.kind === "usdc" ? "USDC 결제" : "카드 자동 결제";

  return (
    <View className="mt-4 rounded-2xl border-[1.5px] border-navy bg-card px-4 py-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-[16px]">내 뱃표</Text>
        <Text className="font-bold text-[13px] text-navy">탑승 번호 No.{item.boardingNumber}</Text>
      </View>
      <View className="mt-3 flex-row items-center gap-4">
        <Text className="text-[13px] text-sub">결제 금액</Text>
        <Text className="font-bold text-[15px]">
          {formatWon(amount)} · {toApproxUsd(amount)}
        </Text>
      </View>
      <View className="mt-3 flex-row">
        <View className="flex-row items-center gap-1 rounded-md bg-[#E4EEE6] px-2 py-1">
          <Check size={13} color="#4F7A5A" />
          <Text className="font-bold text-[12px] text-[#4F7A5A]">
            {methodLabel}
            {payment ? ` · ${formatShortDate(payment.paidAt)}` : ""}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function PaymentPendingBody({
  item,
  defaultMethodId,
  methodsParam,
  cardFailed: cardFailedParam = false,
  payment,
}: PaymentPendingBodyProps) {
  const [sheet, setSheet] = useState<"pay" | "cancel" | null>(null);
  const [sheetKey, setSheetKey] = useState(0);
  const storedIds = usePaymentMethodStore((state) => state.registeredIds);
  const cancel = useBoardingStore((state) => state.cancel);
  const completePayment = useCompletePayment();
  const showToast = useToastStore((state) => state.show);
  const registeredIds = (methodsParam && METHODS_PARAM[methodsParam]) || storedIds;
  const quantity = item.myQuantity ?? 0;
  const amount = estimateBoarding(item, MY_COUNTRY, quantity, false)?.total ?? 0;
  const cardFailed = cardFailedParam && !item.myPaid;
  const closeSheet = () => setSheet(null);
  const paidMethod = PAYMENT_METHODS.find(({ id }) => id === payment?.paymentMethodId);
  const remainingPeople = Math.max(0, (item.totalPeople ?? 0) - (item.paidPeople ?? 0));
  const paidBanner =
    remainingPeople > 0
      ? `${paidMethod?.kind === "usdc" ? "USDC로" : "카드로"} 결제됐어요 · ${remainingPeople}명만 더 결제하면 출항해요`
      : "모두 결제했어요 · 출항했어요";

  return (
    <View className="flex-1">
      <PaymentHeader title={item.title} />
      <View className="h-14 items-center justify-center bg-terra">
        <Text className="font-bold text-[15px] text-white">
          {item.myPaid
            ? paidBanner
            : cardFailed
              ? `카드 결제가 안 됐어요 · ${item.remainingLabel} 안에 바꿔 주세요`
              : `목표 달성 · 결제 기한까지 ${item.remainingLabel}`}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        <PaymentItemSummary
          item={item}
          status={
            <View className="flex-row items-center gap-1">
              <CreditCard size={13} color={colors.terra} />
              <Text className="font-bold text-[12px] text-terra">
                {item.myPaid ? "결제 완료" : "결제 진행"}
              </Text>
            </View>
          }
        />
        <View className="mt-5">
          <PaymentBoatCard item={item} />
        </View>
        {item.myPaid ? (
          <PaidTicket item={item} amount={amount} payment={payment} />
        ) : (
          <View className="mt-4 flex-row gap-2.5 rounded-xl bg-[#FBE9E6] px-3 py-3">
            <Image source={PASSENGER} style={{ width: 20, height: 22 }} />
            <View className="flex-1">
              <Text className="font-bold text-[15px]">
                내 상태 ·{" "}
                {item.myPaid ? "결제 완료" : cardFailed ? "카드 결제 실패" : "결제 대기 중"}
              </Text>
              <Text className="mt-1 text-[13px] leading-[20px]">
                {item.myPaid
                  ? `No.${item.boardingNumber} · 모두 결제하면 배가 출항해요`
                  : cardFailed
                    ? "12시간마다 다시 결제를 시도해요\n기한이 지나면 대기 1번에게 넘어가요"
                    : `No.${item.boardingNumber} · 기한 안에 결제하지 않으면\n자리가 대기 1번에게 넘어가요`}
              </Text>
            </View>
          </View>
        )}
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
        {item.myPaid ? (
          <Pressable
            onPress={() =>
              shareMessage(`JOGAKBO 공동제작 · ${item.title} 결제했어요 · 같이 출항해요`)
            }
            className="mb-3 h-[52px] items-center justify-center rounded-[10px] border border-navy bg-card"
          >
            <Text className="font-bold text-[16px] text-navy">함께 탄 친구에게 결제 알리기</Text>
          </Pressable>
        ) : (
          <>
            <Pressable
              onPress={() => {
                setSheetKey((prev) => prev + 1);
                setSheet("pay");
              }}
              className="h-[52px] items-center justify-center rounded-[10px] bg-navy"
            >
              <Text className="font-bold text-[16px] text-white">
                {`${cardFailed ? "카드 바꾸고 결제하기" : "결제하기"} · ${formatWon(amount)}`}
              </Text>
            </Pressable>
            <Pressable onPress={() => setSheet("cancel")} className="items-center pb-3 pt-2.5">
              <Text className="text-[13px] text-sub underline">탑승 취소</Text>
            </Pressable>
          </>
        )}
      </View>
      <PaySheet
        key={sheetKey}
        visible={sheet === "pay"}
        amount={amount}
        registeredIds={registeredIds}
        defaultMethodId={defaultMethodId}
        failedMethodId={cardFailed ? "card-4821" : undefined}
        onClose={closeSheet}
        onPay={(paymentMethodId) => {
          closeSheet();
          const method = PAYMENT_METHODS.find(({ id }) => id === paymentMethodId);
          if (method?.kind === "usdc") {
            router.push({
              pathname: "/coproductions/pay/[coproductionId]",
              params: { coproductionId: item.id },
            });
            return;
          }
          completePayment(item, paymentMethodId, amount, "detail");
        }}
        onCreate={(kind) => {
          closeSheet();
          showToast(
            kind === "card"
              ? "카드 등록 화면은 준비 중이에요"
              : "USDC 지갑 만들기 화면은 준비 중이에요",
          );
        }}
      />
      <ConfirmDialog
        visible={sheet === "cancel"}
        title="탑승을 취소할까요?"
        description={"결제하지 않고 취소하면\n내 자리는 대기 1번에게 넘어가요"}
        confirmLabel="탑승 취소하기"
        onCancel={closeSheet}
        onConfirm={() => {
          cancel(item.id);
          closeSheet();
        }}
      />
    </View>
  );
}
