import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import TicketStamp from "@/features/ticket/components/TicketStamp";
import type { Ticket } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { ticketCountryLabel } from "@/features/ticket/lib/toTicket";
import { colors } from "@/shared/theme/colors";

const NOTCH = 16;
const STUB = 96;

export default function TicketPass({ ticket }: { ticket: Ticket }) {
  const t = useT();
  const { item, meta, status } = ticket;
  const urgent = status === "paymentDue";
  const borderColor = urgent ? colors.terra : colors.line;
  const waiting = status === "waiting" || status === "waitEnded";
  const quantityLabel = `${meta.option ? `${meta.option} ` : ""}${t("{{n}}개", { n: item.myQuantity ?? 0 })}`;

  return (
    <View style={[styles.card, { borderColor, borderWidth: urgent ? 2 : 1 }]}>
      <View className="flex-1 px-4 py-4">
        <View className="flex-row gap-3">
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
      <View style={[styles.divider, { borderColor }]} />
      <View style={[styles.notch, styles.notchTop, { borderColor }]} />
      <View style={[styles.notch, styles.notchBottom, { borderColor }]} />
      <View className="items-center py-4" style={{ width: STUB }}>
        <Text className="text-[12px] text-sub">{waiting ? "대기 순번" : "탑승 번호"}</Text>
        <Text className="font-bold text-[20px]">
          {waiting ? t("{{n}}번", { n: item.waitNumber }) : `No.${item.boardingNumber}`}
        </Text>
        <View className="mt-auto">
          <TicketStamp status={status} large />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    minHeight: 168,
    borderRadius: 16,
    backgroundColor: colors.card,
    overflow: "hidden",
  },
  divider: { borderLeftWidth: 1, borderStyle: "dashed", marginVertical: 12 },
  notch: {
    position: "absolute",
    right: STUB - NOTCH / 2,
    width: NOTCH,
    height: NOTCH,
    borderRadius: NOTCH / 2,
    borderWidth: 1,
    backgroundColor: colors.paper,
  },
  notchTop: { top: -NOTCH / 2 },
  notchBottom: { bottom: -NOTCH / 2 },
});
