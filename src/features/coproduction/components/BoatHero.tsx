import { Sailboat } from "lucide-react-native";
import { View } from "react-native";
import BoatScene from "@/features/coproduction/components/BoatScene";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import { amountProgress, isRecruitClosed } from "@/features/coproduction/lib/status";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const getHeroText = (item: CoproductionDetail, t: Translate) => {
  if (isRecruitClosed(item)) {
    return {
      label: "모집 마감",
      time: "",
      title: "모집이 마감됐어요",
      description: "다음 배가 뜨면 알림을 받으려면 작가를 팔로우해 주세요",
    };
  }

  if (item.status === "recruiting") {
    // 목표는 금액 기준이고 개수는 참고로만 보여 준다
    const { rate, left } = amountProgress(item);
    const gathered = t("{{people}}명이 {{n}}개를 모았어요", {
      people: item.participantCount,
      n: item.currentQuantity,
    });

    return {
      label: "모집 중",
      time: t("마감까지 {{time}}", { time: item.remainingLabel }),
      title: left > 0 ? t("목표 금액의 {{rate}}%가 모였어요", { rate }) : "목표를 넘겼어요",
      description:
        left > 0
          ? t("{{gathered}} · {{left}} 더 모이면 결제가 시작돼요", {
              gathered,
              left: item.leftText ?? formatWon(left),
            })
          : t("{{gathered}} · 마감 때 결제가 시작돼요", { gathered }),
    };
  }

  return {
    label: "결제 진행 중",
    time: t("결제 마감까지 {{time}}", { time: item.remainingLabel }),
    title: t("{{total}}명 중 {{paid}}명 결제했어요", {
      total: item.totalPeople,
      paid: item.paidPeople,
    }),
    description: "모두 결제하면 출항해요 · 지금 대기를 걸면 빈자리가 날 때 탑승할 수 있어요",
  };
};

export default function BoatHero({ item }: { item: CoproductionDetail }) {
  const t = useT();
  const text = getHeroText(item, t);
  const filledSeats =
    item.status === "recruiting"
      ? Math.ceil(Math.min(1, amountProgress(item).rate / 100) * BOAT_SEAT_COUNT)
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
