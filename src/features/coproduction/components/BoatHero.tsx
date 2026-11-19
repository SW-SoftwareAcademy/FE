import { Sailboat } from "lucide-react-native";
import { View } from "react-native";
import BoatScene from "@/features/coproduction/components/BoatScene";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const getHeroText = (item: CoproductionDetail) => {
  if (item.status === "recruiting") {
    const left = Math.max(0, item.goalQuantity - item.currentQuantity);

    return {
      label: "모집 중",
      time: `마감까지 ${item.remainingLabel}`,
      title: left > 0 ? `${left}개 남았어요` : "목표를 넘겼어요",
      description: `${item.participantCount}명이 ${item.currentQuantity}개를 모았어요 · ${item.goalQuantity}개가 모이면 결제가 시작돼요`,
    };
  }

  if (item.status === "paying") {
    return {
      label: "결제 진행",
      time: `결제 마감까지 ${item.remainingLabel}`,
      title: `${item.totalPeople}명 중 ${item.paidPeople}명 결제했어요`,
      description: "모두 결제하면 출항해요 · 결제하지 않은 자리는 대기 순번에게 넘어가요",
    };
  }

  if (item.status === "producing") {
    return {
      label: "제작 중",
      time: item.shipLabel ?? "",
      title: "출항했어요",
      description: "제작이 끝나면 나라별로 발송해요",
    };
  }

  return {
    label: "발송 완료",
    time: "",
    title: "모두 발송했어요",
    description: "받은 뒤 탑승 후기를 남겨 주세요",
  };
};

export default function BoatHero({ item }: { item: CoproductionDetail }) {
  const text = getHeroText(item);
  const filledSeats =
    item.status === "recruiting"
      ? Math.ceil(Math.min(1, item.currentQuantity / item.goalQuantity) * BOAT_SEAT_COUNT)
      : BOAT_SEAT_COUNT;

  return (
    <View className="overflow-hidden rounded-2xl border border-line bg-card">
      <View className="h-[47px] flex-row items-center justify-between px-[15px]">
        <View className="flex-row items-center gap-1">
          <Sailboat size={14} color={colors.navy} />
          <Text className="font-bold text-[12px] text-navy">{text.label}</Text>
        </View>
        <Text className="font-bold text-[12px] text-terra">{text.time}</Text>
      </View>
      <BoatScene
        filledSeats={filledSeats}
        mySeat={item.boardingNumber ? Math.max(0, filledSeats - 1) : undefined}
      />
      <View className="px-[15px] pb-4 pt-2">
        <Text className="font-bold text-[22px]">{text.title}</Text>
        <Text className="mt-1 text-[12px] text-sub">{text.description}</Text>
      </View>
    </View>
  );
}
