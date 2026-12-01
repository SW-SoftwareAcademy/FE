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

export default function TicketStamp({
  status,
  large = false,
}: {
  status: TicketStatus;
  large?: boolean;
}) {
  const { icon: Icon, label, color } = STAMP[status];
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
      <Text className="font-bold" style={{ color, fontSize: large ? 13 : 12 }}>
        {label}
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
  small: { minWidth: 53, height: 44 },
  large: { minWidth: 62, height: 50 },
});
