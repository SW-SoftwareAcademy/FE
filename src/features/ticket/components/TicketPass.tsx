import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import TicketShape from "@/features/ticket/components/TicketShape";
import TicketStamp from "@/features/ticket/components/TicketStamp";
import type { Ticket } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { ticketCountryLabel } from "@/features/ticket/lib/toTicket";
import { colors } from "@/shared/theme/colors";

const STUB = 96;

export default function TicketPass({ ticket }: { ticket: Ticket }) {
  const t = useT();
  const { item, meta, status } = ticket;
  const urgent = status === "paymentDue";
  const waiting = status === "waiting" || status === "waitEnded";
  const quantityLabel = `${meta.option ? `${meta.option} ` : ""}${t("{{n}}개", { n: item.myQuantity ?? 0 })}`;

  return (
    <View style={styles.card}>
      {/* 외곽은 파인 자리까지 한 덩어리로 (목록 뱃표와 같음) */}
      <TicketShape
        notchFromRight={STUB + 1}
        fill={colors.card}
        stroke={urgent ? colors.terra : colors.line}
        strokeWidth={urgent ? 2 : 1}
      />
      {/* 왼쪽: 그림 · 글자를 뱃표 위아래 가운데에 */}
      <View className="flex-1 justify-center px-4 py-4">
        <View className="flex-row items-center gap-3">
          <Image
            source={item.image}
            contentFit={item.imageFit}
            style={{ width: 76, height: 76, borderRadius: 10, backgroundColor: colors.tint }}
          />
          <View className="flex-1">
            <Text className="font-bold text-[17px]" numberOfLines={2}>
              {item.title}
            </Text>
            <Text className="mt-1 text-[12px] text-sub">
              {t("{{name}} 작가", { name: item.artistName })}
            </Text>
          </View>
        </View>
        <View className="mt-4 flex-row gap-5">
          <View>
            <Text className="text-[12px] text-sub">{waiting ? "대기일" : "탑승일"}</Text>
            <Text className="mt-1 font-bold text-[14px]">{meta.boardedAt ?? "-"}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-[12px] text-sub">도착 나라 · 수량</Text>
            <Text className="mt-1 font-bold text-[14px]" numberOfLines={1}>
              {ticketCountryLabel(ticket)} · {quantityLabel}
            </Text>
          </View>
        </View>
      </View>
      {/* 절취선 (점선) */}
      <View style={styles.divider} />
      {/* 오른쪽: 탑승 번호 · 도장 */}
      <View style={styles.stub}>
        <View className="items-center">
          <Text className="font-medium text-[12px] text-sub">
            {waiting ? "대기 순번" : "탑승 번호"}
          </Text>
          <Text className="font-bold text-[20px] leading-[26px]">
            {waiting
              ? t("{{n}}번", { n: item.waitNumber })
              : item.boardingNumber == null
                ? "-"
                : `No.${item.boardingNumber}`}
          </Text>
        </View>
        <TicketStamp status={status} removed={item.closed === "removed"} large />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", minHeight: 168 },
  divider: {
    position: "absolute",
    right: STUB,
    top: 12,
    bottom: 12,
    borderLeftWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  stub: {
    width: STUB,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
    paddingBottom: 12,
    gap: 8,
  },
});
