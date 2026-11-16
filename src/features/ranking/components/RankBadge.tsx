import { View } from "react-native";
import type { RankChange } from "@/features/ranking/types";
import Text from "@/shared/components/ui/Text";

interface RankBadgeProps {
  rank: number;
  change: RankChange;
}

const CHANGE_TEXT = (change: RankChange) => {
  if (change.type === "up") return { text: `▲${change.amount}`, className: "text-terra" };
  if (change.type === "down") return { text: `▼${change.amount}`, className: "text-navy" };
  if (change.type === "new") return { text: "NEW", className: "text-terra" };

  return { text: "–", className: "text-sub" };
};

export default function RankBadge({ rank, change }: RankBadgeProps) {
  const { text, className } = CHANGE_TEXT(change);

  return (
    <View className="w-9 items-center">
      <Text
        className={`font-bold text-[18px] leading-[22px] ${rank <= 3 ? "text-coral" : "text-ink"}`}
      >
        {rank}
      </Text>
      <Text className={`font-bold text-[12px] ${className}`}>{text}</Text>
    </View>
  );
}
