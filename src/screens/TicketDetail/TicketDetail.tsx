import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowUpRight, Share2 } from "lucide-react-native";
import { type ReactNode, useCallback, useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import OtherShipsRow from "@/features/coproduction/components/OtherShipsRow";
import PaySheet from "@/features/coproduction/components/PaySheet";
import useApproxWon from "@/shared/hooks/useApproxWon";
import { withApprox } from "@/shared/lib/approxWon";
import { BOAT_IMAGES } from "@/features/coproduction/lib/boatSprites";
import {
  findPaymentMethod,
  usePaymentMethodStore,
} from "@/features/coproduction/store/paymentMethodStore";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import useAddPaymentMethod from "@/features/paymentMethod/hooks/useAddPaymentMethod";
import useParticipationReview from "@/features/review/hooks/useParticipationReview";
import TicketPass from "@/features/ticket/components/TicketPass";
import TicketProgress from "@/features/ticket/components/TicketProgress";
import { useCancelTicket, useReceiveTicket } from "@/features/ticket/hooks/useTicketMutations";
import useTicketQuery, {
  isRefreshingOutdated,
  toServerId,
  useTicketPayment,
} from "@/features/ticket/hooks/useTicketQuery";
import {
  ticketCountryLabel,
  toEscrowTerms,
  withRefundDisplay,
} from "@/features/ticket/lib/toTicket";
import type { Ticket } from "@/features/ticket/types";
import type { TicketRefund } from "@/shared/api/generated/model";
import usePaymentRecheck from "@/features/ticket/hooks/usePaymentRecheck";
import { toCheckoutGate } from "@/features/ticket/lib/checkoutGate";
import BackHeader from "@/shared/components/layout/BackHeader";
import EscrowSection from "@/features/web3/components/EscrowSection";
import CenterButton from "@/shared/components/ui/CenterButton";
import { isWeb3Enabled } from "@/shared/lib/env";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { formatWon } from "@/shared/lib/currency";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

// 내 결제의 환불이 실제로 끝났는지 (결제 조회 paymentStatus=REFUNDED 일 때만)
type Translate = ReturnType<typeof useT>;

interface EndContext {
  refunded: boolean;
  t: Translate;
}

const removedBody = ({ payment }: Ticket, { refunded, t }: EndContext) => {
  const reason = t("운영 정책에 맞지 않아 내려갔어요.");
  if (!payment?.paidAt) return `${reason} ${t("결제 전이라 낼 돈도, 돌려받을 돈도 없어요.")}`;
  return refunded
    ? `${reason} ${t("결제한 금액은 자동으로 돌려드렸어요.")}`
    : `${reason} ${t("환불을 진행하고 있어요 · 환불이 끝나면 알려드려요.")}`;
};

const END_MESSAGE: Partial<
  Record<Ticket["status"], (ticket: Ticket, context: EndContext) => [string, string]>
> = {
  expired: ({ meta }, { t }) => [
    "결제 기한이 지나 탑승이 취소됐어요",
    t("{{deadline}}까지 결제하지 않아 자동으로 취소됐어요. 결제한 금액이 없어 환불도 없어요.", {
      deadline: meta.deadlineLabel ?? t("결제 기한"),
    }),
  ],
  waitEnded: () => [
    "이번엔 자리가 나지 않았어요",
    "모든 자리가 결제돼 배가 출항했어요. 대기 중엔 결제하지 않아서 낼 돈도, 돌려받을 돈도 없어요.",
  ],
  failed: (ticket, context) =>
    ticket.item.closed === "removed"
      ? ["공동제작이 내려갔어요", removedBody(ticket, context)]
      : [
          "이번 배는 출항하지 못했어요",
          ticket.refundAmount
            ? context.t("결제한 금액 {{amount}}은 자동으로 돌려드려요.", {
                amount: ticket.refundAmountText ?? formatWon(ticket.refundAmount),
              })
            : "결제 전이라 낼 돈도, 돌려받을 돈도 없어요.",
        ],
  cancelled: () => ["탑승을 취소했어요", "결제 전에 취소해서 낼 돈도, 돌려받을 돈도 없어요."],
  waiting: ({ item }, { t }) => [
    t("대기 {{n}}번이에요", { n: item.waitNumber }),
    "결제하지 않은 자리가 생기면 순서대로 알려드려요. 대기 중엔 결제되지 않아요.",
  ],
};

function InfoBox({ title, body }: { title: string; body: string }) {
  return (
    <View className="rounded-xl border border-line bg-card px-4 py-3.5">
      <Text className="font-bold text-[16px]">{title}</Text>
      <Text className="mt-1.5 text-[13px] leading-[20px]">{body}</Text>
    </View>
  );
}

// 카드 자동 환불이 안 돼 운영팀이 계좌를 요청했을 때 (정산 받을 곳 화면과 같은 카드 모양)
function RefundAccountBox({ ticketId, refund }: { ticketId: string; refund: TicketRefund }) {
  const t = useT();
  const submitted = refund.account?.accountMasked;
  return (
    <View className="mt-3 rounded-xl bg-tint px-4 py-3.5">
      <Text className="font-bold text-[15px]">
        {submitted ? "환불 받을 계좌를 보냈어요" : "환불 받을 계좌를 알려 주세요"}
      </Text>
      <Text className="mt-1 text-[13px] leading-[20px] text-sub">
        {submitted
          ? t("{{bank}} {{account}} · 확인 후 이 계좌로 보내드려요", {
              bank: refund.account?.bankName ?? "",
              account: submitted,
            })
          : "카드로 자동 환불하지 못했어요. 계좌를 알려 주시면 그 계좌로 돌려드려요"}
      </Text>
      <Pressable
        onPress={() =>
          router.push({ pathname: "/tickets/refund-account/[ticketId]", params: { ticketId } })
        }
        className="mt-3 h-11 items-center justify-center rounded-xl border border-navy bg-card"
        accessibilityRole="button"
      >
        <Text className="font-bold text-[14px] text-navy">
          {submitted ? "계좌 고치기" : "계좌 입력하기"}
        </Text>
      </Pressable>
    </View>
  );
}

function BottomBar({ children }: { children: ReactNode }) {
  return (
    <View className="flex-row gap-2 border-t border-line bg-paper px-5 pb-3 pt-3">{children}</View>
  );
}

function PrimaryButton({
  label,
  onPress,
  fill = true,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  fill?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`h-[52px] ${fill ? "flex-1" : "w-full"} items-center justify-center rounded-[10px] ${
        disabled ? "bg-[#E5E5E5]" : "bg-navy active:bg-navy-pressed"
      }`}
    >
      <Text className={`font-bold text-[16px] ${disabled ? "text-sub" : "text-white"}`}>
        {label}
      </Text>
    </Pressable>
  );
}

function OutlineButton({
  label,
  onPress,
  icon,
}: {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="h-[52px] flex-1 flex-row items-center justify-center gap-1 rounded-[10px] border border-navy bg-card"
    >
      <Text className="font-bold text-[16px] text-navy">{label}</Text>
      {icon}
    </Pressable>
  );
}

// 결제 진행 옆 작은 배: 선체만 두면 잘린 조각처럼 보여서 까치 사공 · 결제한 승객(최대 3)을 태운다
const MINI_BOAT = { width: 60, height: 38, hull: 14 };

function MiniBoat({ paid }: { paid: number }) {
  return (
    <View style={{ width: MINI_BOAT.width, height: MINI_BOAT.height }}>
      <Image
        source={BOAT_IMAGES.boatman}
        style={{ position: "absolute", left: 3, bottom: MINI_BOAT.hull - 5, width: 21, height: 24 }}
        contentFit="contain"
      />
      {BOAT_IMAGES.passengers.slice(0, Math.min(3, paid)).map((source, index) => (
        <Image
          key={index}
          source={source}
          style={{
            position: "absolute",
            left: 24 + index * 10,
            bottom: MINI_BOAT.hull - 4,
            width: 12,
            height: 13,
          }}
          contentFit="contain"
        />
      ))}
      <Image
        source={BOAT_IMAGES.hull}
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: MINI_BOAT.width,
          height: MINI_BOAT.hull,
        }}
        contentFit="contain"
      />
    </View>
  );
}

// 서버 paymentProgress 가 있을 때만 (없는 단계는 문구를 숨긴다)
function PaymentProgress({ ticket }: { ticket: Ticket }) {
  const t = useT();
  const progress = ticket.paymentProgress;
  if (!progress) return null;
  const { paidCount, participantCount } = progress;
  const ratio = paidCount / (participantCount || 1);

  return (
    <View className="flex-row items-center gap-3">
      <MiniBoat paid={paidCount} />
      <View className="flex-1">
        <Text className="font-bold text-[16px]">
          {t("{{total}}명 중 {{paid}}명 결제", { total: participantCount, paid: paidCount })}
        </Text>
        <View className="mt-2 h-2 overflow-hidden rounded-full bg-line">
          <View
            className="h-full rounded-full bg-navy"
            style={{ width: `${Math.min(1, ratio) * 100}%` }}
          />
        </View>
        <Text className="mt-1.5 text-[12px] text-sub">모두 결제하면 배가 출항해요</Text>
      </View>
    </View>
  );
}

function PaymentBreakdown({ ticket }: { ticket: Ticket }) {
  const t = useT();
  const approx = useApproxWon();
  const estimate = ticket.amounts;
  const COUNTRY = t(ticketCountryLabel(ticket));
  if (!estimate) return null;

  const tier = estimate.tierQuantity
    ? t(" ({{country}} 배 {{n}}개 구간)", { country: COUNTRY, n: estimate.tierQuantity })
    : "";
  const texts = estimate.texts ?? {};
  const rows = [
    ["상품 금액", texts.goods ?? formatWon(estimate.goods)],
    [`${t("묶음 배송비")}${tier}`, texts.bundleFee ?? formatWon(estimate.bundleFee)],
    [
      t("{{country}} 국내 배송 (우리 집까지)", { country: COUNTRY }),
      texts.domesticFee ?? formatWon(estimate.domesticFee),
    ],
    ["관세·세금", texts.tax ?? formatWon(estimate.tax)],
  ] as const;

  return (
    <View>
      <Text className="font-bold text-[17px]">결제 금액</Text>
      <View className="mt-3 gap-2.5">
        {rows.map(([label, value]) => (
          <View key={label} className="flex-row justify-between">
            <Text className="text-[13px] text-sub">{label}</Text>
            <Text className="font-medium text-[13px]">{value}</Text>
          </View>
        ))}
      </View>
      <View className="my-3 h-px bg-line" />
      <View className="flex-row justify-between">
        <Text className="text-[14px]">합계</Text>
        <Text className="font-bold text-[14px]">
          {texts.total ??
            withApprox(formatWon(estimate.total), approx(estimate.total, estimate.totalUsd))}
        </Text>
      </View>
    </View>
  );
}

function ShipmentBox({ ticket }: { ticket: Ticket }) {
  const t = useT();
  const { meta, status } = ticket;
  const COUNTRY = t(ticketCountryLabel(ticket));
  if (!meta.carrier) return null;
  // 서버 송장은 나라 물류센터까지의 국제 발송이다 (현지 배송 정보는 아직 없음)
  // 수령 확인 전에만 '받았어요' 안내
  const askReceipt = status === "launched" && meta.canConfirmReceipt;
  const body = askReceipt
    ? t(
        "{{country}} 물류센터로 보냈어요. 배송 조회는 택배사 페이지에서 확인할 수 있어요. 받으면 '받았어요'를 눌러 주세요",
        { country: COUNTRY },
      )
    : t("{{country}} 물류센터로 보냈어요. 배송 조회는 택배사 페이지에서 확인할 수 있어요", {
        country: COUNTRY,
      });

  return (
    <InfoBox
      title={t("{{carrier}} · 운송장 {{number}}", {
        carrier: meta.carrier,
        number: meta.trackingNumber,
      })}
      body={body}
    />
  );
}

function TicketBody({ ticket, onRefresh }: { ticket: Ticket; onRefresh: () => void }) {
  const t = useT();
  const { item, status, meta } = ticket;
  const [sheet, setSheet] = useState<"pay" | "cancel" | null>(null);
  const [sheetKey, setSheetKey] = useState(0);
  const { methods, defaultCardId } = usePaymentMethodStore();
  const openPaySheet = useCallback(() => {
    setSheetKey((prev) => prev + 1);
    setSheet("pay");
  }, []);
  const COUNTRY = t(ticketCountryLabel(ticket));
  const addMethod = useAddPaymentMethod(openPaySheet);
  const cancel = useCancelTicket();
  const receipt = useReceiveTicket();
  // 후기 작성 여부는 서버 상태(written·canWrite)로 정한다 · 받은 뱃표만 조회
  const reviewState = useParticipationReview(ticket.id, status === "received");
  const review = reviewState.data;
  // 내려간 공동제작은 결제했을 때만 환불 상태를 확인한다
  const removedPaid =
    item.closed === "removed" &&
    Boolean(ticket.payment?.paidAt || ticket.payment?.paymentId !== undefined);
  // 결제한 배가 내려가거나 출항하지 못하면 환불 진행(계좌 요청 포함)을 확인한다
  const refundCase =
    removedPaid ||
    (status === "failed" &&
      Boolean(ticket.refundAmount || ticket.payment?.paymentId !== undefined));
  // USDC 결제면 안전결제 발송 기한도 결제 조회에서 받는다
  const usdcPaid = isWeb3Enabled && ticket.payment?.method === "usdc";
  const paymentQuery = useTicketPayment(
    ticket.id,
    status === "paymentDue" || refundCase || usdcPaid,
  );
  const refund = paymentQuery.data?.refund;
  const checkoutState = paymentQuery.data?.checkoutState;
  // 카드 결제 버튼 기준은 결제 화면들과 같다 (승인 확인 중이면 막고 다시 확인만)
  const gate = toCheckoutGate(paymentQuery.data);
  const checkoutNotice = gate.notice;
  const recheck = usePaymentRecheck(Number(ticket.id));
  // 서버 canPay 는 카드 결제 전용이라 USDC 뱃표는 늘 false 로 온다. USDC 는 안전결제가 켜져 있으면 연다
  const usdcDue = paymentQuery.data?.method?.type === "USDC";
  const canPay = (usdcDue ? isWeb3Enabled : gate.canPay) && item.closed !== "removed";
  const recheckable = !usdcDue && gate.reviewing && item.closed !== "removed";
  const amount = ticket.paymentAmount ?? 0;
  // 환불 진행이 있으면 그 상태로만 완료를 판단한다 (계좌 미제출·확인 중은 완료가 아님)
  const refunded = refund
    ? refund.status === "COMPLETED"
    : paymentQuery.data?.paymentStatus === "REFUNDED";
  // 표시 통화 금액 (결제 정보 → 뱃표 순, 없으면 원화)
  const displayAmountText =
    formatPriceDisplay(paymentQuery.data?.displayAmounts?.totalAmount) ?? ticket.paymentAmountText;
  const amountText = displayAmountText ?? formatWon(amount);
  // 환불 금액은 결제 조회의 표시 통화 금액(refund.displayAmount)을 먼저 쓴다
  const ended = END_MESSAGE[status]?.(withRefundDisplay(ticket, refund), { refunded, t });
  const trackingUrl = meta.trackingUrl;
  const showProgress = !ended;
  const receiptId = ticket.payment?.method === "card" ? ticket.payment.paymentId : undefined;
  const openCheckout = () =>
    router.push({ pathname: "/tickets/pay/[ticketId]", params: { ticketId: ticket.id } });
  const openArtist = () =>
    router.push({ pathname: "/artists/[artistId]", params: { artistId: item.artistId } });
  const openArtistShips = () =>
    router.push({
      pathname: "/artists/[artistId]",
      params: { artistId: item.artistId, tab: "ships" },
    });
  const openCoproduction = () =>
    router.push({
      pathname: "/coproductions/[coproductionId]",
      params: { coproductionId: item.id },
    });

  const receive = () => {
    if (receipt.isPending) return;
    receipt.mutate(
      { participationId: Number(ticket.id) },
      {
        onSuccess: () => {
          // 수령 완료 후 상세를 다시 불러와 안내 문구 · 버튼을 바꾼다
          onRefresh();
          useToastStore.getState().show("받은 뱃표는 '지난 뱃표'로 옮겼어요", {
            label: "보기",
            onPress: () => router.navigate({ pathname: "/ticket", params: { tab: "past" } }),
          });
        },
      },
    );
  };

  const bottom = (() => {
    if (status === "paymentDue") return null;
    if (status === "launched" && (trackingUrl || meta.canConfirmReceipt)) {
      return (
        <BottomBar>
          {trackingUrl && (
            <OutlineButton
              label="배송 조회"
              onPress={() => Linking.openURL(trackingUrl)}
              icon={<ArrowUpRight size={16} color={colors.navy} />}
            />
          )}
          {meta.canConfirmReceipt && (
            <PrimaryButton
              label={receipt.isPending ? "확인하고 있어요" : "받았어요"}
              onPress={receive}
            />
          )}
        </BottomBar>
      );
    }
    if (status === "received" && (review?.written || review?.canWrite)) {
      const openReview = () =>
        router.push({
          pathname: "/tickets/review/[ticketId]",
          params: { ticketId: ticket.id },
        });
      return (
        <BottomBar>
          {review.written ? (
            // 누르면 서버에 저장된 내 후기를 보여준다
            <Pressable
              onPress={openReview}
              accessibilityRole="button"
              className="h-[52px] flex-1 items-center justify-center rounded-[10px] bg-tint"
            >
              <Text className="font-bold text-[15px] text-sub">탑승 후기를 남겼어요</Text>
            </Pressable>
          ) : (
            <PrimaryButton label="탑승 후기 남기기" onPress={openReview} />
          )}
        </BottomBar>
      );
    }
    // 후기 상태를 읽는 동안은 버튼을 잠깐 비워 둔다 (작성 전 버튼이 깜빡이지 않게)
    if (status === "received" && reviewState.isPending) return null;
    if (status === "boarding" || status === "waiting") {
      return (
        <BottomBar>
          <OutlineButton label="공동제작 보기" onPress={openCoproduction} />
        </BottomBar>
      );
    }
    if (ended) {
      return (
        <BottomBar>
          <PrimaryButton
            label={t("{{name}} 작가 다른 배 보기", { name: item.artistName })}
            onPress={openArtistShips}
          />
        </BottomBar>
      );
    }

    return (
      <BottomBar>
        <OutlineButton label="작가 프로필 보기" onPress={openArtist} />
      </BottomBar>
    );
  })();

  return (
    <View className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        <TicketPass ticket={ticket} />
        {status === "paymentDue" && (
          <View className="mt-4 rounded-xl border border-line bg-card px-4 py-3.5">
            <Text className="text-[13px] text-sub">결제 기한까지</Text>
            <Text className="mt-1 font-bold text-[24px] text-terra">
              {item.remainingLabel ?? "-"}
            </Text>
            <Text className="mt-2 text-[13px] leading-[20px]">
              {meta.deadlineLabel
                ? `${t("{{deadline}}까지", { deadline: meta.deadlineLabel })}\n`
                : ""}
              지나면 내 자리가 대기 1번에게 넘어가요
            </Text>
            {checkoutNotice && (
              <Text className="mt-2 font-bold text-[13px] text-terra">{checkoutNotice}</Text>
            )}
          </View>
        )}
        {(status === "paymentDue" || status === "awaitingLaunch") && (
          <View className="mt-6">
            <PaymentProgress ticket={ticket} />
          </View>
        )}
        {ended && (
          <View className="mt-4">
            <InfoBox title={ended[0]} body={ended[1]} />
            {refund?.accountInputAvailable && (
              <RefundAccountBox ticketId={ticket.id} refund={refund} />
            )}
          </View>
        )}
        {isWeb3Enabled && (
          <EscrowSection
            participationId={Number(ticket.id)}
            shipDeadline={toEscrowTerms(paymentQuery.data).shipDeadline}
          />
        )}
        {showProgress && (
          <>
            <Text className="mt-8 font-bold text-[17px]">진행 상황</Text>
            <View className="mt-3">
              <TicketProgress
                status={status}
                itemStatus={item.status}
                meta={meta}
                country={ticketCountryLabel(ticket)}
              />
            </View>
            {status === "launched" || status === "received" ? (
              <View className="mt-5">
                <ShipmentBox ticket={ticket} />
              </View>
            ) : (
              <>
                <Text className="mt-5 text-[12px] text-sub">
                  {t(
                    "결제까지는 공동제작 전체{{goal}} 기준 · 발송부터는 {{country}} 배 기준이에요",
                    {
                      goal:
                        item.goalAmount !== undefined
                          ? t("(목표 {{amount}}{{rate}})", {
                              amount: item.goalAmountText ?? formatWon(item.goalAmount),
                              rate:
                                item.achievementRate !== undefined
                                  ? ` · ${item.achievementRate}%`
                                  : "",
                            })
                          : t("({{n}}개)", { n: item.goalQuantity }),
                      country: COUNTRY,
                    },
                  )}
                </Text>
                <View className="mt-2 flex-row justify-between border-b border-line pb-3">
                  <Text className="text-[14px] text-sub">받는 곳</Text>
                  <Text className="font-bold text-[14px]">
                    {t("{{country}} 물류센터 → 우리 집", { country: COUNTRY })}
                  </Text>
                </View>
              </>
            )}
          </>
        )}
        {(status === "paymentDue" || status === "awaitingLaunch") && (
          <View className="mt-7">
            <PaymentBreakdown ticket={ticket} />
          </View>
        )}
        {receiptId !== undefined && (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/tickets/receipt/[paymentId]",
                params: { paymentId: String(receiptId) },
              })
            }
            className="mt-5 self-start"
            hitSlop={6}
          >
            <Text className="text-[13px] text-sub underline">카드 영수증 보기</Text>
          </Pressable>
        )}
        {ended && status !== "waiting" && (
          <View className="-mx-5 mt-8">
            <OtherShipsRow
              artistId={item.artistId}
              artistName={item.artistName}
              excludeId={item.id}
            />
          </View>
        )}
      </ScrollView>
      {status === "paymentDue" && (
        <View className="border-t border-line bg-paper px-5 pt-3">
          <PrimaryButton
            fill={false}
            disabled={recheckable ? recheck.isPending : !canPay}
            label={
              recheckable
                ? t(recheck.isPending ? "확인하고 있어요" : "결제 상태 다시 확인하기")
                : canPay
                  ? `${t(checkoutState === "FAILED" ? "다시 결제하기" : "지금 결제하기")} · ${amountText}`
                  : (checkoutNotice ?? "지금은 결제할 수 없어요")
            }
            onPress={
              recheckable ? () => recheck.recheck(paymentQuery.data?.paymentId) : openPaySheet
            }
          />
          <Pressable
            onPress={() => setSheet("cancel")}
            disabled={cancel.isPending}
            className="items-center pb-3 pt-2.5"
          >
            <Text className="text-[13px] text-sub underline">탑승 취소</Text>
          </Pressable>
        </View>
      )}
      {bottom}
      <PaySheet
        key={sheetKey}
        visible={sheet === "pay"}
        amount={amount}
        amountText={displayAmountText}
        methods={methods}
        defaultMethodId={defaultCardId}
        onClose={() => setSheet(null)}
        onPay={(paymentMethodId) => {
          setSheet(null);
          const method = findPaymentMethod(paymentMethodId);
          if (method?.kind === "usdc") {
            router.push({
              pathname: "/coproductions/pay/[coproductionId]",
              params: { coproductionId: item.id, participationId: ticket.id },
            });
            return;
          }
          openCheckout();
        }}
        onCreate={(kind) => {
          setSheet(null);
          addMethod.create(kind);
        }}
      />
      <WalletCreateSheet {...addMethod.walletSheet} />
      <ConfirmDialog
        visible={sheet === "cancel"}
        title="탑승을 취소할까요?"
        description={"결제하지 않고 취소하면\n내 자리는 대기 1번에게 넘어가요"}
        confirmLabel="탑승 취소하기"
        onCancel={() => setSheet(null)}
        onConfirm={() => {
          setSheet(null);
          if (!cancel.isPending) cancel.mutate({ participationId: Number(ticket.id) });
        }}
      />
    </View>
  );
}

export default function TicketDetail() {
  const t = useT();
  const { ticketId = "" } = useLocalSearchParams<{ ticketId: string }>();
  const query = useTicketQuery(ticketId);
  const { data: ticket, isPending, isError, refetch } = query;
  // 오래된 캐시를 다시 받는 중이면 예전 상태 대신 불러오는 모양을 보여 준다
  const outdated = isRefreshingOutdated(query);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title="뱃표"
        right={
          ticket ? (
            <Pressable
              // 세로 탑승권 이미지 저장 · 링크 복사 화면 (Figma C. 뱃표 공유)
              onPress={() =>
                router.push({
                  pathname: "/tickets/share/[ticketId]",
                  params: { ticketId: ticket.id },
                })
              }
              hitSlop={8}
              accessibilityLabel={t("공유")}
            >
              <Share2 size={22} color={colors.ink} />
            </Pressable>
          ) : undefined
        }
      />
      {isError ? (
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-[14px] text-sub">뱃표를 불러오지 못했어요</Text>
          <CenterButton label="다시 시도" className="mt-4" onPress={() => refetch()} />
        </View>
      ) : (isPending && toServerId(ticketId) !== undefined) || outdated ? (
        <View className="gap-4 px-5 pt-3">
          <Skeleton height={168} radius={16} />
          <Skeleton height={320} radius={12} />
        </View>
      ) : ticket ? (
        <TicketBody ticket={ticket} onRefresh={() => refetch()} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">뱃표를 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
