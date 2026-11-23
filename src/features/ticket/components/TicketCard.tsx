import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { Linking, Pressable, StyleSheet, View } from "react-native";
import { estimateBoarding, toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import type { CoproductionDetail } from "@/features/coproduction/types";
import TicketStamp from "@/features/ticket/components/TicketStamp";
import type { Ticket, TicketMeta, TicketStatus } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

const NOTCH = 14;

const PAST_STATUSES: TicketStatus[] = ["received", "cancelled", "failed", "expired", "waitEnded"];

const UPDATE_SHORT: Record<string, string> = {
  "update-sample": "샘플 완성",
  "update-start": "제작 시작",
  "update-launch": "출항",
};

const formatMonthDay = (date?: string) => {
  if (!date) return "";
  const [month, day] = date.split(".").map(Number);
  return `${month}월 ${day}일`;
};

const getInfo = (status: TicketStatus, item: CoproductionDetail, meta: TicketMeta) => {
  const country = COUNTRY_LABEL[MY_COUNTRY];
  const quantity = item.myQuantity ?? 0;

  if (status === "paymentDue") {
    const amount = estimateBoarding(item, MY_COUNTRY, quantity, false)?.total ?? 0;
    return `${country} · ${quantity}개 · 결제 금액 ${formatWon(amount)}`;
  }
  if (status === "boarding") {
    const left = item.goalQuantity - item.currentQuantity;
    const progress =
      left > 0 && left <= 5
        ? `${left}개 남음 · D-${item.daysLeft}`
        : `${item.currentQuantity}/${item.goalQuantity}개 · 마감 D-${item.daysLeft}`;
    return `${country} · ${quantity}개 · ${progress}`;
  }
  if (status === "waiting") return `대기 ${item.waitNumber}번 · 자리가 나면 알려드려요`;
  if (status === "awaitingLaunch") {
    if (item.status === "paying") {
      return `결제 완료 · ${item.totalPeople}명 중 ${item.paidPeople}명 결제`;
    }
    if (item.status === "paid") return "결제 완료 · 곧 제작을 시작해요";
    if (item.status === "made") {
      return item.shipLabel ? `제작 완료 · ${item.shipLabel}` : "제작 완료 · 곧 보내요";
    }
    const latest = item.updates?.[0];
    const step = latest ? (UPDATE_SHORT[latest.id] ?? latest.title) : "제작 중";
    return item.shipLabel ? `${step} · ${item.shipLabel}` : step;
  }

  if (status === "received") return `${formatMonthDay(meta.endedAt)}에 받았어요`;
  if (status === "cancelled")
    return `탑승 취소 · ${formatMonthDay(meta.endedAt ?? meta.boardedAt?.slice(5))}`;
  if (status === "expired") return "결제 기한이 지나 취소됐어요";
  if (status === "waitEnded") return "이번엔 자리가 나지 않았어요";
  if (status === "failed") {
    if (item.closed === "removed") return "운영 정책에 맞지 않아 내려갔어요";
    return item.closed === "unpaid" ? "결제가 목표에 못 미쳤어요" : "목표 수량이 모이지 않았어요";
  }

  return "우리 집으로 보냈어요 · 배송 조회";
};

interface TicketCardProps {
  ticket: Ticket;
  onPress: () => void;
}

export default function TicketCard({ ticket, onPress }: TicketCardProps) {
  const { item, status, meta } = ticket;
  const past = PAST_STATUSES.includes(status);
  const waiting = status === "waiting" || status === "waitEnded";
  const refund = status === "failed" ? item.myPayment?.amount : undefined;
  const urgent = status === "paymentDue";
  const borderColor = urgent ? colors.terra : colors.line;
  const trackingUrl = status === "launched" ? item.shipment?.trackingUrl : undefined;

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
            <Text className="mt-0.5 text-[12px] text-sub">{item.artistName} 작가</Text>
            {trackingUrl ? (
              <Pressable
                onPress={() => Linking.openURL(trackingUrl)}
                className="mt-2 flex-row items-center"
                hitSlop={6}
              >
                <Text className="shrink text-[12px] text-navy" numberOfLines={1}>
                  {getInfo(status, item, meta)}
                </Text>
                <ChevronRight size={13} color={colors.navy} />
              </Pressable>
            ) : (
              <Text
                className={`mt-2 text-[12px] ${past ? "text-sub" : "text-navy"}`}
                numberOfLines={1}
              >
                {getInfo(status, item, meta)}
              </Text>
            )}
          </View>
        </View>
        {refund !== undefined && (
          <View className="mt-2 self-end rounded-md bg-[#E4EEE6] px-2 py-1">
            <Text className="font-medium text-[12px] text-[#4F7A5A]">
              {formatWon(refund)} · {toApproxUsd(refund)} 환불 완료
            </Text>
          </View>
        )}
        {urgent && (
          <View className="mt-2">
            <Text className="text-[12px] text-sub">남은 시간</Text>
            <Text className="font-bold text-[22px] text-terra">{item.remainingLabel}</Text>
          </View>
        )}
      </View>
      <View style={[styles.divider, { borderColor }]} />
      <View style={[styles.notch, styles.notchTop, { borderColor }]} />
      <View style={[styles.notch, styles.notchBottom, { borderColor }]} />
      <View className="w-[84px] items-center py-3.5">
        <Text className="text-[12px] text-sub">{waiting ? "대기 순번" : "탑승 번호"}</Text>
        <Text className="font-bold text-[17px]">
          {waiting ? `${item.waitNumber}번` : `No.${item.boardingNumber}`}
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
