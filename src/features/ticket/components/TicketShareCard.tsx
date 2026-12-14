import { Image } from "expo-image";
import { type ComponentRef, forwardRef } from "react";
import { StyleSheet, View } from "react-native";
import TicketOutline from "@/assets/icons/ticket/share/ticket-outline.svg";
import TicketStamp from "@/features/ticket/components/TicketStamp";
import type { Ticket } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { colors } from "@/shared/theme/colors";

// Figma 'C. 뱃표 공유' 세로 탑승권 (401:15433). 이미지로 저장 · 공유하는 카드라 크기를 고정한다
export const SHARE_CARD = { width: 270, height: 480 } as const;
const PAD = 16;

// 탑승 번호 · 출항일 · 탑승 인원 한 칸
function Field({ label, value, left }: { label: string; value: string; left: number }) {
  return (
    <View style={[styles.field, { left }]}>
      <Text className="font-medium text-[12px] text-sub">{label}</Text>
      <Text className="mt-[3px] font-bold text-[15px]" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const TicketShareCard = forwardRef<ComponentRef<typeof View>, { ticket: Ticket }>(
  function TicketShareCard({ ticket }, ref) {
    const t = useT();
    const { item, meta, status } = ticket;
    const number = item.boardingNumber == null ? "-" : `No.${item.boardingNumber}`;

    return (
      // collapsable=false: 안드로이드에서 이미지 캡처 대상이 사라지지 않게
      <View ref={ref} collapsable={false} style={styles.card}>
        <View style={StyleSheet.absoluteFill}>
          <TicketOutline width={SHARE_CARD.width} height={SHARE_CARD.height} />
        </View>
        {/* 머리 */}
        <View style={styles.head}>
          <Text className="font-bold text-[12px]" style={styles.onNavy}>
            JOGAKBO · 뱃표
          </Text>
          <Text className="font-bold text-[15px]" style={styles.onNavy}>
            {number}
          </Text>
        </View>
        <Image
          source={item.image}
          contentFit={item.imageFit}
          style={styles.photo}
          accessibilityIgnoresInvertColors
        />
        <View style={styles.title}>
          <Text className="font-bold text-[18px]" numberOfLines={1}>
            {item.title}
          </Text>
          <Text className="mt-[7px] text-[13px] text-sub" numberOfLines={1}>
            {t("{{name}} 작가", { name: item.artistName })}
          </Text>
        </View>
        {/* 절취선 (외곽의 옆 홈 자리) */}
        <View style={styles.divider} />
        <Field label={t("탑승 번호")} value={number} left={PAD} />
        <Field label={t("출항일")} value={meta.departedAt ?? "-"} left={100} />
        <Field
          label={t("탑승 인원")}
          value={item.totalPeople == null ? "-" : t("{{n}}명", { n: item.totalPeople })}
          left={184}
        />
        <View style={styles.stamp}>
          <TicketStamp status={status} removed={item.closed === "removed"} large />
        </View>
      </View>
    );
  },
);

export default TicketShareCard;

const styles = StyleSheet.create({
  card: {
    width: SHARE_CARD.width,
    height: SHARE_CARD.height,
    borderRadius: 18,
    overflow: "hidden",
  },
  head: {
    height: 44,
    paddingHorizontal: PAD,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.navy,
  },
  photo: {
    position: "absolute",
    left: PAD,
    top: 61,
    width: SHARE_CARD.width - PAD * 2,
    height: 200,
    borderRadius: 12,
    backgroundColor: colors.tint,
  },
  title: { position: "absolute", left: PAD, right: PAD, top: 275 },
  divider: {
    position: "absolute",
    left: PAD,
    right: PAD,
    top: 335,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  // text-card 는 기본 text-ink 에 밀려서 색을 직접 준다
  onNavy: { color: colors.card },
  field: { position: "absolute", top: 353 },
  stamp: { position: "absolute", left: 163, top: 408 },
});
