import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { publicStatusLabel } from "@/features/coproduction/lib/status";
import type { CoproductionSummary } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

function ProgressLine({ ratio, color }: { ratio: number; color: string }) {
  return (
    <View className="h-[3px] overflow-hidden rounded-full bg-line">
      <View
        className="h-full rounded-full"
        style={{ width: `${Math.min(1, ratio) * 100}%`, backgroundColor: color }}
      />
    </View>
  );
}

function CardProgress({ item }: { item: CoproductionSummary }) {
  if (item.status === "recruiting" && !item.closed) {
    const ratio = item.currentQuantity / item.goalQuantity;
    const amount = (item.price * item.currentQuantity).toLocaleString("ko-KR");

    return (
      <View className="mt-1">
        <View className="flex-row items-end justify-between">
          <View className="flex-row items-end gap-1">
            <Text className="font-bold text-[15px] text-coral">{Math.round(ratio * 100)}%</Text>
            <Text className="mb-px text-[12px] text-sub">{amount}원</Text>
          </View>
          <Text className="mb-px font-bold text-[12px]">{item.daysLeft}일 남음</Text>
        </View>
        <View className="mt-2">
          <ProgressLine ratio={ratio} color={colors.coral} />
        </View>
      </View>
    );
  }

  if (item.status === "paying" && !item.closed) {
    return (
      <View className="mt-2">
        <View className="flex-row justify-between">
          <Text className="font-bold text-[13px] text-navy">
            {item.totalPeople}명 중 {item.paidPeople}명 결제
          </Text>
          <Text className="text-[13px] text-sub">{item.remainingLabel}</Text>
        </View>
        <View className="mt-1.5">
          <ProgressLine
            ratio={(item.paidPeople ?? 0) / (item.totalPeople ?? 1)}
            color={colors.navy}
          />
        </View>
      </View>
    );
  }

  return (
    <View className="mt-2 flex-row justify-between">
      <Text className="font-bold text-[13px] text-sub">{publicStatusLabel(item)}</Text>
      {!item.closed && <Text className="text-[13px] text-sub">{item.shipLabel}</Text>}
    </View>
  );
}

export default function CoproductionCard({ item }: { item: CoproductionSummary }) {
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/coproductions/[coproductionId]",
          params: { coproductionId: item.id },
        })
      }
      className="flex-1"
    >
      <View className="aspect-square overflow-hidden rounded-xl bg-tint">
        <Image
          source={item.image}
          style={{ width: "100%", height: "100%" }}
          contentFit={item.imageFit}
          transition={150}
        />
      </View>
      <Text className="mt-2.5 text-[12px] text-sub">{item.artistName}</Text>
      <Text className="font-medium text-[14px]" numberOfLines={1}>
        {item.title}
      </Text>
      <Text className="font-bold text-[14px]">{formatWon(item.price)}</Text>
      <CardProgress item={item} />
    </Pressable>
  );
}
