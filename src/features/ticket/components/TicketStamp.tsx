import {
  Ban,
  Check,
  CircleSlash,
  Clock,
  Hourglass,
  type LucideIcon,
  Paintbrush,
  Truck,
  User,
  X,
} from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import type { TicketStatus } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { colors } from "@/shared/theme/colors";

const GOLD = "#C9A23A";

const STAMP: Record<TicketStatus, { icon: LucideIcon; label: string; color: string }> = {
  paymentDue: { icon: Clock, label: "결제 대기", color: colors.terra },
  boarding: { icon: User, label: "탑승 중", color: colors.navy },
  waiting: { icon: Hourglass, label: "대기 중", color: colors.navy },
  awaitingLaunch: { icon: Paintbrush, label: "출항 대기", color: colors.navy },
  launched: { icon: Truck, label: "출항 완료", color: colors.navy },
  received: { icon: Check, label: "수령 완료", color: GOLD },
  cancelled: { icon: X, label: "탑승 취소", color: colors.sub },
  failed: { icon: CircleSlash, label: "모집 실패", color: colors.sub },
  expired: { icon: Ban, label: "기한 초과", color: colors.sub },
  waitEnded: { icon: Ban, label: "대기 종료", color: colors.sub },
};

const REMOVED_STAMP = { icon: CircleSlash, label: "내려감", color: colors.sub };

export default function TicketStamp({
  status,
  large = false,
  removed = false,
}: {
  status: TicketStatus;
  large?: boolean;
  // 관리자가 내린 공동제작 (모집 실패 도장 대신 '내려감')
  removed?: boolean;
}) {
  const t = useT();
  const {
    icon: Icon,
    label,
    color,
  } = removed && status !== "cancelled" ? REMOVED_STAMP : STAMP[status];
  // 띄어쓰기가 있는 번역(영어 등)만 단어 사이에서 두 줄로. 일본어 · 한국어는 글자 중간에서 끊기지 않게 한 줄
  const shown = t(label);
  const lines = shown.includes(" ") ? 2 : 1;
  // Figma 도장: 탑승 중은 속이 찬 사람 모양
  const filled = status === "boarding";

  return (
    <View style={[styles.stamp, large ? styles.large : styles.small, { borderColor: color }]}>
      <Icon
        size={large ? 18 : 16}
        color={color}
        fill={filled ? color : "none"}
        strokeWidth={filled ? 1.5 : 2}
      />
      {/* 도장은 뱃표 오른쪽 칸(목록 86 · 상세 96)을 넘지 않게 최대 너비를 둔다.
          그래도 넘치면 글자를 줄여 도장 안에 맞춘다 */}
      <Text
        className="text-center font-bold"
        style={{ color, fontSize: large ? 13 : 12 }}
        numberOfLines={lines}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {shown}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Figma '도장 · 탑승 중': 시계 방향으로 8도 기운 둥근 네모, 1.6 테두리, 아이콘 위 · 글자 아래
  stamp: {
    borderRadius: 8,
    borderWidth: 1.6,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    paddingHorizontal: 7,
    transform: [{ rotate: "8deg" }],
  },
  small: { minWidth: 53, maxWidth: 74, minHeight: 44, paddingVertical: 3 },
  large: { minWidth: 62, maxWidth: 80, minHeight: 50, paddingVertical: 4 },
});
