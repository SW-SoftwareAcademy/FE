import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import useApproxWon from "@/shared/hooks/useApproxWon";
import { withApprox } from "@/shared/lib/approxWon";
import TicketStamp from "@/features/ticket/components/TicketStamp";
import type { Ticket, TicketStatus } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { ticketCountryLabel } from "@/features/ticket/lib/toTicket";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

const NOTCH = 14;

const PAST_STATUSES: TicketStatus[] = ["received", "cancelled", "failed", "expired", "waitEnded"];

type Translate = ReturnType<typeof useT>;

const formatMonthDay = (t: Translate, date?: string) => {
  if (!date) return "";
  const [month, day] = date.split(".").map(Number);
  return t("{{month}}월 {{day}}일", { month, day });
};

const getInfo = (ticket: Ticket, t: Translate) => {
  const { status, item, meta, paymentAmount } = ticket;
  const country = t(ticketCountryLabel(ticket));
  const quantity = item.myQuantity ?? 0;
  const base = t("{{country}} · {{n}}개", { country, n: quantity });

  if (status === "paymentDue") {
    const amount =
      paymentAmount !== undefined
        ? t(" · 결제 금액 {{amount}}", { amount: formatWon(paymentAmount) })
        : "";
    return `${base}${amount}`;
  }
  if (status === "boarding") {
    const { currentQuantity, goalQuantity, daysLeft, achievementRate } = item;
    const dDay = daysLeft !== undefined ? `D-${daysLeft}` : "";
    const closing = dDay ? t(" · 마감 {{dDay}}", { dDay }) : "";
    // 목표는 금액 기준이라 달성률을 먼저 보여 준다
    if (achievementRate !== undefined) {
      return `${base} · ${achievementRate}%${closing}`;
    }
    if (currentQuantity === undefined || goalQuantity === undefined) {
      return base;
    }
    const left = goalQuantity - currentQuantity;
    const progress =
      left > 0 && left <= 5
        ? `${t("{{n}}개 남음", { n: left })}${dDay ? ` · ${dDay}` : ""}`
        : `${t("{{current}}/{{goal}}개", { current: currentQuantity, goal: goalQuantity })}${closing}`;
    return `${base} · ${progress}`;
  }
  if (status === "waiting") {
    return t("대기 {{n}}번 · 자리가 나면 알려드려요", { n: item.waitNumber });
  }
  if (status === "awaitingLaunch") {
    if (meta.progressNote) return meta.progressNote;
    if (item.status === "paying" && item.totalPeople !== undefined) {
      return t("결제 완료 · {{total}}명 중 {{paid}}명 결제", {
        total: item.totalPeople,
        paid: item.paidPeople ?? 0,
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

  return "우리 집으로 보냈어요 · 배송 조회";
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
  const borderColor = urgent ? colors.terra : colors.line;
  const trackingUrl = status === "launched" ? meta.trackingUrl : undefined;

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { borderColor, borderWidth: urgent ? 2 : 1 }]}
    >
      <View className="flex-1 px-3.5 py-3.5">
        <View className="flex-row gap-3">
          <Image
            source={item.image}
            contentFit={item.imageFit}
            style={{ width: 60, height: 60, borderRadius: 8, backgroundColor: colors.tint }}
          />
          <View className="flex-1">
            <Text className="font-bold text-[16px]" numberOfLines={1}>
              {item.title}
            </Text>
            <Text className="mt-0.5 text-[12px] text-sub">
              {t("{{name}} 작가", { name: item.artistName })}
            </Text>
            {trackingUrl ? (
              <Pressable
                onPress={() => Linking.openURL(trackingUrl)}
                className="mt-2 flex-row items-center"
                hitSlop={6}
              >
                <Text className="shrink text-[12px] text-navy" numberOfLines={1}>
                  {getInfo(ticket, t)}
                </Text>
                <ChevronRight size={13} color={colors.navy} />
              </Pressable>
            ) : (
              <Text
                className={`mt-2 text-[12px] ${past ? "text-sub" : "text-navy"}`}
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
              {t("{{won}} 환불", { won: withApprox(formatWon(refund), approx(refund)) })}
            </Text>
          </View>
        )}
        {urgent && (
          <View className="mt-2">
            <Text className="text-[12px] text-sub">남은 시간</Text>
            <Text className="font-bold text-[22px] text-terra">{item.remainingLabel ?? "-"}</Text>
          </View>
        )}
      </View>
      <View style={[styles.divider, { borderColor }]} />
      <View style={[styles.notch, styles.notchTop, { borderColor }]} />
      <View style={[styles.notch, styles.notchBottom, { borderColor }]} />
      <View className="w-[84px] items-center py-3.5">
        <Text className="text-[12px] text-sub">{waiting ? "대기 순번" : "탑승 번호"}</Text>
        <Text className="font-bold text-[17px]">
          {waiting ? t("{{n}}번", { n: item.waitNumber }) : `No.${item.boardingNumber}`}
        </Text>
        <View className="mt-auto">
          <TicketStamp status={status} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 14,
    backgroundColor: colors.card,
    overflow: "hidden",
  },
  divider: {
    borderLeftWidth: 1,
    borderStyle: "dashed",
    marginVertical: 10,
  },
  notch: {
    position: "absolute",
    right: 84 - NOTCH / 2,
    width: NOTCH,
    height: NOTCH,
    borderRadius: NOTCH / 2,
    borderWidth: 1,
    backgroundColor: colors.paper,
  },
  notchTop: { top: -NOTCH / 2 },
  notchBottom: { bottom: -NOTCH / 2 },
});
