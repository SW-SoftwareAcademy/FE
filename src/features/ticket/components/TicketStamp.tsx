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
  awaitingLaunch: { icon: Hourglass, label: "출항 대기", color: colors.navy },
  producing: { icon: Paintbrush, label: "제작 중", color: colors.navy },
  shipped: { icon: Truck, label: "발송 완료", color: colors.navy },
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

  return (
    <View style={[styles.stamp, large ? styles.large : styles.small, { borderColor: color }]}>
      <Icon size={large ? 15 : 13} color={color} />
      <Text style={[styles.text, { color, fontSize: large ? 12 : 11 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    transform: [{ rotate: "-8deg" }],
  },
  small: { width: 60, height: 44 },
  large: { width: 66, height: 50 },
  text: { fontFamily: "NotoSansKR-Bold" },
});
