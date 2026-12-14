import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import useApproxWon from "@/shared/hooks/useApproxWon";
import { withApprox } from "@/shared/lib/approxWon";
import TicketShape from "@/features/ticket/components/TicketShape";
import TicketStamp from "@/features/ticket/components/TicketStamp";
import type { Ticket, TicketStatus } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { ticketCountryLabel } from "@/features/ticket/lib/toTicket";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

// 오른쪽 탑승 번호 칸 폭 (Figma: 절취선 x=264 / 350)
const STUB_WIDTH = 86;

const PAST_STATUSES: TicketStatus[] = ["received", "cancelled", "failed", "expired", "waitEnded"];

type Translate = ReturnType<typeof useT>;

const formatMonthDay = (t: Translate, date?: string) => {
  if (!date) return "";
  const [month, day] = date.split(".").map(Number);
  return t("{{month}}월 {{day}}일", { month, day });
};

const getInfo = (ticket: Ticket, t: Translate) => {
  const { status, item, meta, paymentAmount, paymentAmountText } = ticket;
  const country = t(ticketCountryLabel(ticket));
  const quantity = item.myQuantity ?? 0;
  const base = t("{{country}} · {{n}}개", { country, n: quantity });

  // 관리자가 내린 공동제작은 뱃표 진행 상태보다 먼저 알린다
  if (item.closed === "removed" && status !== "cancelled")
    return "운영 정책에 맞지 않아 내려갔어요";
  if (status === "paymentDue") {
    const amount =
      paymentAmount !== undefined
        ? t(" · 결제 금액 {{amount}}", { amount: paymentAmountText ?? formatWon(paymentAmount) })
        : "";
    return `${base}${amount}`;
  }
  if (status === "boarding") {
    const { daysLeft } = item;
    // 뱃표에는 내가 산 개수만 (모인 수량 · 달성률은 보여 주지 않는다)
    return daysLeft !== undefined
      ? `${base}${t(" · 마감 {{dDay}}", { dDay: `D-${daysLeft}` })}`
      : base;
  }
  if (status === "waiting") {
    return t("대기 {{n}}번 · 자리가 나면 알려드려요", { n: item.waitNumber });
  }
  if (status === "awaitingLaunch") {
    if (meta.progressNote) return meta.progressNote;
    if (
      item.status === "paying" &&
      item.totalPeople !== undefined &&
      item.paidPeople !== undefined
    ) {
      return t("결제 완료 · {{total}}명 중 {{paid}}명 결제", {
        total: item.totalPeople,
        paid: item.paidPeople,
      });
    }
    return "결제 완료 · 곧 제작을 시작해요";
  }

  if (status === "received") {
    return t("{{date}}에 받았어요", { date: formatMonthDay(t, meta.endedAt) });
  }
  if (status === "cancelled")
    return t("탑승 취소 · {{date}}", {
      date: formatMonthDay(t, meta.endedAt ?? meta.boardedAt?.slice(5)),
    });
  if (status === "expired") return "결제 기한이 지나 취소됐어요";
  if (status === "waitEnded") return "이번엔 자리가 나지 않았어요";
  if (status === "failed") {
    if (item.closed === "removed") return "운영 정책에 맞지 않아 내려갔어요";
    return item.closed === "unpaid" ? "결제가 목표에 못 미쳤어요" : "목표 수량이 모이지 않았어요";
  }
  if (!meta.canConfirmReceipt) return meta.progressNote ?? "제작 중이에요";

  // 서버 송장은 나라 물류센터까지의 국제 발송이라 '우리 집으로'라고 하지 않는다
  return t("{{country}} 물류센터로 보냈어요 · 배송 조회", { country });
};

interface TicketCardProps {
  ticket: Ticket;
  onPress: () => void;
}

export default function TicketCard({ ticket, onPress }: TicketCardProps) {
  const t = useT();
  const approx = useApproxWon();
  const { item, status, meta } = ticket;
  const past = PAST_STATUSES.includes(status);
  const waiting = status === "waiting" || status === "waitEnded";
  const refund = status === "failed" && ticket.refundAmount ? ticket.refundAmount : undefined;
  const urgent = status === "paymentDue";
  const trackingUrl = status === "launched" ? meta.trackingUrl : undefined;
  // 탑승 접수일 (대기 탑승은 대기 접수일) · 11.26
  const boardedDate = meta.boardedAt?.slice(5);
  const boardedLabel = boardedDate
    ? t(waiting ? "{{date}} 대기 접수" : "{{date}} 탑승", { date: boardedDate })
    : undefined;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      {/* 외곽은 파인 자리까지 한 덩어리로 (Figma 뱃표 외곽) */}
      <TicketShape
        notchFromRight={STUB_WIDTH + 1}
        fill={colors.card}
        stroke={urgent ? colors.terra : colors.line}
        strokeWidth={urgent ? 2 : 1}
      />
      {/* 왼쪽: 그림 · 글자를 뱃표 위아래 가운데에 */}
      <View className="flex-1 justify-center py-4 pl-4 pr-3.5">
        <View className="flex-row items-center gap-2.5">
          <Image
            source={item.image}
            contentFit={item.imageFit}
            style={{ width: 60, height: 60, borderRadius: 10, backgroundColor: colors.tint }}
          />
          <View className="flex-1">
            <Text className="font-bold text-[15px]" numberOfLines={1}>
              {item.title}
            </Text>
            <Text className="mt-0.5 text-[12px] text-sub" numberOfLines={1}>
              {t("{{name}} 작가", { name: item.artistName })}
              {boardedLabel ? ` · ${boardedLabel}` : ""}
            </Text>
            {trackingUrl ? (
              <Pressable
                onPress={() => Linking.openURL(trackingUrl)}
                className="mt-1.5 flex-row items-center"
                hitSlop={6}
              >
                <Text
                  className="shrink font-medium text-[12px] leading-[17px] text-navy"
                  numberOfLines={1}
                >
                  {getInfo(ticket, t)}
                </Text>
                <ChevronRight size={14} color={colors.navy} />
              </Pressable>
            ) : (
              <Text
                className={`mt-1.5 font-medium text-[12px] leading-[17px] ${past ? "text-sub" : "text-navy"}`}
                numberOfLines={1}
              >
                {getInfo(ticket, t)}
              </Text>
            )}
          </View>
        </View>
        {refund !== undefined && (
          <View className="mt-2 self-end rounded-md bg-[#E4EEE6] px-2 py-1">
            <Text className="font-medium text-[12px] text-[#4F7A5A]">
              {t("{{won}} 환불", {
                won: ticket.refundAmountText ?? withApprox(formatWon(refund), approx(refund)),
              })}
            </Text>
          </View>
        )}
        {urgent && (
          <View className="mt-4">
            <Text className="text-[12px] text-sub">남은 시간</Text>
            <Text className="font-bold text-[22px] leading-[26px] text-terra">
              {item.remainingLabel ?? "-"}
            </Text>
          </View>
        )}
      </View>
      {/* 절취선 (점선) */}
      <View style={styles.divider} />
      {/* 오른쪽: 탑승 번호 · 도장 */}
      <View style={styles.stub}>
        <View className="items-center">
          <Text className="font-medium text-[12px] text-sub">
            {waiting ? "대기 순번" : "탑승 번호"}
          </Text>
          <Text className="font-bold text-[16px] leading-[20px]">
            {waiting
              ? t("{{n}}번", { n: item.waitNumber })
              : item.boardingNumber == null
                ? "-"
                : `No.${item.boardingNumber}`}
          </Text>
        </View>
        <TicketStamp status={status} removed={item.closed === "removed"} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", minHeight: 116 },
  divider: {
    position: "absolute",
    right: STUB_WIDTH,
    top: 12,
    bottom: 12,
    borderLeftWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  stub: {
    width: STUB_WIDTH,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 14,
    paddingBottom: 8,
    gap: 8,
  },
});
