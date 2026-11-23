import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowUpRight, Share2 } from "lucide-react-native";
import { type ReactNode, useCallback, useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import OtherShipsRow from "@/features/coproduction/components/OtherShipsRow";
import PaySheet from "@/features/coproduction/components/PaySheet";
import useCompletePayment from "@/features/coproduction/hooks/useCompletePayment";
import { estimateBoarding, toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import { BOAT_IMAGES } from "@/features/coproduction/lib/boatSprites";
import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
import {
  findPaymentMethod,
  usePaymentMethodStore,
} from "@/features/coproduction/store/paymentMethodStore";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import useAddPaymentMethod from "@/features/paymentMethod/hooks/useAddPaymentMethod";
import { useReviewStore } from "@/features/review/store/reviewStore";
import TicketPass from "@/features/ticket/components/TicketPass";
import TicketProgress from "@/features/ticket/components/TicketProgress";
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import { useTicketStore } from "@/features/ticket/store/ticketStore";
import type { Ticket } from "@/features/ticket/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { shareMessage } from "@/shared/lib/share";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const COUNTRY = COUNTRY_LABEL[MY_COUNTRY];

const END_MESSAGE: Partial<Record<Ticket["status"], (ticket: Ticket) => [string, string]>> = {
  expired: ({ meta }) => [
    "결제 기한이 지나 탑승이 취소됐어요",
    `${meta.deadlineLabel ?? "결제 기한"}까지 결제하지 않아 자동으로 취소됐어요. 결제한 금액이 없어 환불도 없어요.`,
  ],
  waitEnded: () => [
    "이번엔 자리가 나지 않았어요",
    "모든 자리가 결제돼 배가 출항했어요. 대기 중엔 결제하지 않아서 낼 돈도, 돌려받을 돈도 없어요.",
  ],
  failed: ({ item }) =>
    item.closed === "removed"
      ? [
          "공동제작이 내려갔어요",
          "운영 정책에 맞지 않아 내려갔어요. 결제한 금액은 자동으로 돌려드렸어요.",
        ]
      : [
          "이번 배는 출항하지 못했어요",
          item.myPayment
            ? "결제한 금액은 자동으로 돌려드렸어요. 지갑에서 확인할 수 있어요."
            : "결제 전이라 낼 돈도, 돌려받을 돈도 없어요.",
        ],
  cancelled: () => ["탑승을 취소했어요", "결제 전에 취소해서 낼 돈도, 돌려받을 돈도 없어요."],
  waiting: ({ item }) => [
    `대기 ${item.waitNumber}번이에요`,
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

function BottomBar({ children }: { children: ReactNode }) {
  return (
    <View className="flex-row gap-2 border-t border-line bg-paper px-5 pb-3 pt-3">{children}</View>
  );
}

function PrimaryButton({
  label,
  onPress,
  fill = true,
}: {
  label: string;
  onPress: () => void;
  fill?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`h-[52px] ${fill ? "flex-1" : "w-full"} items-center justify-center rounded-[10px] bg-navy`}
    >
      <Text className="font-bold text-[16px] text-white">{label}</Text>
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

function PaymentProgress({ ticket }: { ticket: Ticket }) {
  const { item } = ticket;
  const ratio = (item.paidPeople ?? 0) / (item.totalPeople ?? 1);

  return (
    <View className="flex-row items-center gap-3">
      <Image source={BOAT_IMAGES.hull} style={{ width: 52, height: 13 }} contentFit="contain" />
      <View className="flex-1">
        <Text className="font-bold text-[16px]">
          {item.totalPeople}명 중 {item.paidPeople}명 결제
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
  const { item } = ticket;
  const quantity = item.myQuantity ?? 0;
  const estimate = estimateBoarding(item, MY_COUNTRY, quantity, false);
  if (!estimate) return null;

  const rows = [
    ["상품 금액", estimate.goods],
    [`묶음 배송비 (${COUNTRY} 배 ${estimate.currentTier.minQuantity}개 구간)`, estimate.bundleFee],
    [`${COUNTRY} 국내 배송 (우리 집까지)`, estimate.domesticFee],
    ["관세·세금", estimate.tax],
  ] as const;

  return (
    <View>
      <Text className="font-bold text-[17px]">결제 금액</Text>
      <View className="mt-3 gap-2.5">
        {rows.map(([label, value]) => (
          <View key={label} className="flex-row justify-between">
            <Text className="text-[13px] text-sub">{label}</Text>
            <Text className="font-medium text-[13px]">{formatWon(value)}</Text>
          </View>
        ))}
      </View>
      <View className="my-3 h-px bg-line" />
      <View className="flex-row justify-between">
        <Text className="text-[14px]">합계</Text>
        <Text className="font-bold text-[14px]">
          {formatWon(estimate.total)} · {toApproxUsd(estimate.total)}
        </Text>
      </View>
    </View>
  );
}

function ShipmentBox({ ticket }: { ticket: Ticket }) {
  const { meta } = ticket;
  if (!meta.carrier) return null;

  return (
    <InfoBox
      title={`${meta.carrier} · 운송장 ${meta.trackingNumber}`}
      body={`${COUNTRY} 물류센터에서 우리 집으로 보냈어요. 배송 조회는 택배사 페이지에서 확인할 수 있어요. 받으면 '받았어요'를 눌러 주세요`}
    />
  );
}

function TicketBody({ ticket }: { ticket: Ticket }) {
  const { item, status, meta } = ticket;
  const [sheet, setSheet] = useState<"pay" | "cancel" | null>(null);
  const [sheetKey, setSheetKey] = useState(0);
  const { methods, defaultCardId } = usePaymentMethodStore();
  const openPaySheet = useCallback(() => {
    setSheetKey((prev) => prev + 1);
    setSheet("pay");
  }, []);
  const addMethod = useAddPaymentMethod(openPaySheet);
  const cancel = useBoardingStore((state) => state.cancel);
  const markReceived = useTicketStore((state) => state.markReceived);
  const myReview = useReviewStore((state) => state.reviews[ticket.id]);
  const completePayment = useCompletePayment();
  const amount = estimateBoarding(item, MY_COUNTRY, item.myQuantity ?? 0, false)?.total ?? 0;
  const ended = END_MESSAGE[status]?.(ticket);
  const trackingUrl = item.shipment?.trackingUrl;
  const showProgress = !ended;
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
    markReceived(ticket.id);
    useToastStore.getState().show("받은 뱃표는 '지난 뱃표'로 옮겼어요", {
      label: "보기",
      onPress: () => router.navigate({ pathname: "/ticket", params: { tab: "past" } }),
    });
  };

  const bottom = (() => {
    if (status === "paymentDue") return null;
    if (status === "launched") {
      return (
        <BottomBar>
          {trackingUrl && (
            <OutlineButton
              label="배송 조회"
              onPress={() => Linking.openURL(trackingUrl)}
              icon={<ArrowUpRight size={16} color={colors.navy} />}
            />
          )}
          <PrimaryButton label="받았어요" onPress={receive} />
        </BottomBar>
      );
    }
    if (status === "received") {
      return (
        <BottomBar>
          {myReview ? (
            <View className="h-[52px] flex-1 items-center justify-center rounded-[10px] bg-tint">
              <Text className="font-bold text-[15px] text-sub">탑승 후기를 남겼어요</Text>
            </View>
          ) : (
            <PrimaryButton
              label="탑승 후기 남기기"
              onPress={() =>
                router.push({
                  pathname: "/tickets/review/[ticketId]",
                  params: { ticketId: ticket.id },
                })
              }
            />
          )}
        </BottomBar>
      );
    }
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
          <PrimaryButton label={`${item.artistName} 작가 다른 배 보기`} onPress={openArtistShips} />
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
            <Text className="mt-1 font-bold text-[24px] text-terra">{item.remainingLabel}</Text>
            <Text className="mt-2 text-[13px] leading-[20px]">
              {meta.deadlineLabel ? `${meta.deadlineLabel}까지\n` : ""}지나면 내 자리가 대기 1번에게
              넘어가요
            </Text>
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
          </View>
        )}
        {showProgress && (
          <>
            <Text className="mt-8 font-bold text-[17px]">진행 상황</Text>
            <View className="mt-3">
              <TicketProgress status={status} itemStatus={item.status} meta={meta} />
            </View>
            {status === "launched" || status === "received" ? (
              <View className="mt-5">
                <ShipmentBox ticket={ticket} />
              </View>
            ) : (
              <>
                <Text className="mt-5 text-[12px] text-sub">
                  결제까지는 공동제작 전체({item.goalQuantity}개) 기준 · 발송부터는 {COUNTRY} 배
                  기준이에요
                </Text>
                <View className="mt-2 flex-row justify-between border-b border-line pb-3">
                  <Text className="text-[14px] text-sub">받는 곳</Text>
                  <Text className="font-bold text-[14px]">{COUNTRY} 물류센터 → 우리 집</Text>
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
            label={`지금 결제하기 · ${formatWon(amount)}`}
            onPress={openPaySheet}
          />
          <Pressable onPress={() => setSheet("cancel")} className="items-center pb-3 pt-2.5">
            <Text className="text-[13px] text-sub underline">탑승 취소</Text>
          </Pressable>
        </View>
      )}
      {bottom}
      <PaySheet
        key={sheetKey}
        visible={sheet === "pay"}
        amount={amount}
        methods={methods}
        defaultMethodId={defaultCardId}
        onClose={() => setSheet(null)}
        onPay={(paymentMethodId) => {
          setSheet(null);
          const method = findPaymentMethod(paymentMethodId);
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
          cancel(item.id);
        }}
      />
    </View>
  );
}

export default function TicketDetail() {
  const { ticketId = "" } = useLocalSearchParams<{ ticketId: string }>();
  const { tickets, isPending } = useMyTickets();
  const ticket =
    tickets.find(({ id }) => id === ticketId) ??
    tickets.find(({ id }) => id === `${ticketId}-cancelled`);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title="뱃표"
        right={
          ticket ? (
            <Pressable
              onPress={() => shareMessage(`JOGAKBO 뱃표 · ${ticket.item.title}`)}
              hitSlop={8}
              accessibilityLabel="공유"
            >
              <Share2 size={22} color={colors.ink} />
            </Pressable>
          ) : undefined
        }
      />
      {isPending ? (
        <View className="gap-4 px-5 pt-3">
          <Skeleton height={168} radius={16} />
          <Skeleton height={320} radius={12} />
        </View>
      ) : ticket ? (
        <TicketBody ticket={ticket} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">뱃표를 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
