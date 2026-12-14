import { Image } from "expo-image";
import { router } from "expo-router";
import { CreditCard } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import MyTicketCard, { formatShortDate } from "@/features/coproduction/components/MyTicketCard";
import PaySheet from "@/features/coproduction/components/PaySheet";
import PaymentBoatCard from "@/features/coproduction/components/PaymentBoatCard";
import PaymentHeader from "@/features/coproduction/components/PaymentHeader";
import PaymentItemSummary from "@/features/coproduction/components/PaymentItemSummary";
import { estimateBoarding } from "@/features/coproduction/lib/boardingEstimate";
import {
  findPaymentMethod,
  usePaymentMethodStore,
} from "@/features/coproduction/store/paymentMethodStore";
import type { CoproductionDetail, PaymentMethod } from "@/features/coproduction/types";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import useAddPaymentMethod from "@/features/paymentMethod/hooks/useAddPaymentMethod";
import { useCancelTicket } from "@/features/ticket/hooks/useTicketMutations";
import usePaymentRecheck from "@/features/ticket/hooks/usePaymentRecheck";
import { toServerId, useTicketPayment } from "@/features/ticket/hooks/useTicketQuery";
import { toCheckoutGate } from "@/features/ticket/lib/checkoutGate";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import useShareProject from "@/features/coproduction/hooks/useShareProject";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";
import useSyncWalletMethod from "@/features/wallet/hooks/useSyncWalletMethod";

const PASSENGER = require("@/assets/images/made/detail/boat/passenger-1.webp");

const METHODS_PARAM: Record<string, PaymentMethod["kind"][]> = {
  none: [],
  card: ["card"],
  wallet: ["usdc"],
};

interface PaymentPendingBodyProps {
  item: CoproductionDetail;
  methodsParam?: string;
  cardFailed?: boolean;
}

const showTicketMissing = () => useToastStore.getState().show("뱃표 정보를 불러오지 못했어요");

export default function PaymentPendingBody({
  item,
  methodsParam,
  cardFailed: cardFailedParam = false,
}: PaymentPendingBodyProps) {
  const t = useT();
  const shareProject = useShareProject(item.id);
  const [sheet, setSheet] = useState<"pay" | "cancel" | null>(null);
  const [sheetKey, setSheetKey] = useState(0);
  // 이미 만든 실제 지갑을 결제 수단에 넣는다
  useSyncWalletMethod();
  const { methods, defaultCardId, keepOnly } = usePaymentMethodStore();
  const cancel = useCancelTicket();
  const participationId = toServerId(item.participationId);
  const payment = item.myPayment;
  const quantity = item.myQuantity ?? 0;
  const myCountry = useMyCountry();
  const amount = estimateBoarding(item, myCountry, quantity, false)?.total ?? 0;
  // 결제 정보: 표시 통화 금액과 카드 결제 가능 여부 (뱃표 상세 · 카드 결제 화면과 같은 기준)
  const paymentQuery = useTicketPayment(participationId?.toString());
  const displayAmountText = formatPriceDisplay(paymentQuery.data?.displayAmounts?.totalAmount);
  const amountText = displayAmountText ?? formatWon(amount);
  const gate = toCheckoutGate(paymentQuery.data);
  const usdcDue = paymentQuery.data?.method?.type === "USDC";
  const recheck = usePaymentRecheck(participationId ?? 0);
  const recheckable = !usdcDue && gate.reviewing;
  const payBlocked = !usdcDue && !gate.canPay;
  const cardFailed = cardFailedParam && !item.myPaid;
  const closeSheet = () => setSheet(null);
  const openPaySheet = useCallback(() => {
    setSheetKey((prev) => prev + 1);
    setSheet("pay");
  }, []);
  const addMethod = useAddPaymentMethod(openPaySheet);
  const paidMethod = payment ? { kind: payment.methodKind } : undefined;

  useEffect(() => {
    const kinds = methodsParam ? METHODS_PARAM[methodsParam] : undefined;
    if (kinds) keepOnly(kinds);
  }, [methodsParam, keepOnly]);
  const remainingPeople = Math.max(0, (item.totalPeople ?? 0) - (item.paidPeople ?? 0));
  const paidBanner =
    remainingPeople > 0
      ? t(
          paidMethod?.kind === "usdc"
            ? "USDC로 결제됐어요 · {{n}}명만 더 결제하면 출항해요"
            : "카드로 결제됐어요 · {{n}}명만 더 결제하면 출항해요",
          { n: remainingPeople },
        )
      : "모두 결제했어요 · 출항했어요";

  return (
    <View className="flex-1">
      <PaymentHeader title={item.title} projectId={item.id} />
      <View className="h-14 items-center justify-center bg-terra">
        <Text className="font-bold text-[15px] text-white">
          {item.myPaid
            ? paidBanner
            : cardFailed
              ? t("카드 결제가 안 됐어요 · {{time}} 안에 바꿔 주세요", {
                  time: item.remainingLabel,
                })
              : t("목표 달성 · 결제 기한까지 {{time}}", { time: item.remainingLabel })}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        <PaymentItemSummary
          item={item}
          status={
            <View className="flex-row items-center gap-1">
              <CreditCard size={13} color={colors.terra} />
              <Text className="font-bold text-[12px] text-terra">
                {item.myPaid ? "결제 완료" : "결제 진행 중"}
              </Text>
            </View>
          }
        />
        <View className="mt-5">
          <PaymentBoatCard item={item} />
        </View>
        {item.myPaid ? (
          <View className="mt-4">
            <MyTicketCard
              boardingNumber={item.boardingNumber}
              amount={amount}
              amountText={displayAmountText}
              badge={`${t(paidMethod?.kind === "usdc" ? "USDC 결제" : "카드 결제")}${
                payment ? ` · ${formatShortDate(payment.paidAt)}` : ""
              }`}
            />
          </View>
        ) : (
          <View className="mt-4 flex-row gap-2.5 rounded-xl bg-[#FBE9E6] px-3 py-3">
            <Image source={PASSENGER} style={{ width: 20, height: 22 }} />
            <View className="flex-1">
              <Text className="font-bold text-[15px]">
                {t("내 상태 · {{status}}", {
                  status: t(
                    item.myPaid
                      ? "결제 완료"
                      : cardFailed
                        ? "카드 결제 실패"
                        : gate.reviewing && gate.notice
                          ? gate.notice
                          : "결제 대기 중",
                  ),
                })}
              </Text>
              <Text className="mt-1 text-[13px] leading-[20px]">
                {item.myPaid
                  ? t("No.{{n}} · 모두 결제하면 배가 출항해요", { n: item.boardingNumber })
                  : cardFailed
                    ? "기한 안에 다시 결제해 주세요\n기한이 지나면 대기 1번에게 넘어가요"
                    : t("No.{{n}} · 기한 안에 결제하지 않으면\n자리가 대기 1번에게 넘어가요", {
                        n: item.boardingNumber,
                      })}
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
              shareProject(
                t("JOGAKBO 공동제작 · {{title}} 결제했어요 · 같이 출항해요", { title: item.title }),
              )
            }
            className="mb-3 h-[52px] items-center justify-center rounded-[10px] border border-navy bg-card"
          >
            <Text className="font-bold text-[16px] text-navy">함께 탄 친구에게 결제 알리기</Text>
          </Pressable>
        ) : (
          <>
            <Pressable
              onPress={
                recheckable ? () => recheck.recheck(paymentQuery.data?.paymentId) : openPaySheet
              }
              disabled={recheckable ? recheck.isPending : payBlocked}
              className={`h-[52px] items-center justify-center rounded-[10px] ${
                payBlocked && !recheckable ? "bg-[#E5E5E5]" : "bg-navy active:bg-navy-pressed"
              }`}
            >
              <Text
                className={`font-bold text-[16px] ${
                  payBlocked && !recheckable ? "text-sub" : "text-white"
                }`}
              >
                {recheckable
                  ? t(recheck.isPending ? "확인하고 있어요" : "결제 상태 다시 확인하기")
                  : payBlocked
                    ? t(gate.notice ?? "지금은 결제할 수 없어요")
                    : `${t(cardFailed ? "카드 바꾸고 결제하기" : "결제하기")} · ${amountText}`}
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
        amountText={displayAmountText}
        methods={methods}
        defaultMethodId={defaultCardId}
        failedMethodId={cardFailed ? defaultCardId : undefined}
        onClose={closeSheet}
        onPay={(paymentMethodId) => {
          closeSheet();
          if (participationId === undefined) {
            showTicketMissing();
            return;
          }
          const method = findPaymentMethod(paymentMethodId);
          if (method?.kind === "usdc") {
            router.push({
              pathname: "/coproductions/pay/[coproductionId]",
              params: { coproductionId: item.id, participationId: String(participationId) },
            });
            return;
          }
          router.push({
            pathname: "/tickets/pay/[ticketId]",
            params: { ticketId: String(participationId) },
          });
        }}
        onCreate={(kind) => {
          closeSheet();
          addMethod.create(kind);
        }}
      />
      <WalletCreateSheet {...addMethod.walletSheet} />
      <ConfirmDialog
        visible={sheet === "cancel"}
        title="탑승을 취소할까요?"
        description={"결제하지 않고 취소하면\n내 자리는 대기 1번에게 넘어가요"}
        confirmLabel="탑승 취소하기"
        onCancel={closeSheet}
        onConfirm={() => {
          closeSheet();
          if (participationId === undefined) showTicketMissing();
          else if (!cancel.isPending) cancel.mutate({ participationId });
        }}
      />
    </View>
  );
}
