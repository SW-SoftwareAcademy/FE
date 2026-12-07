import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import ImageStatusPill from "@/features/coproduction/components/ImageStatusPill";
import {
  amountProgress,
  isRecruitClosed,
  publicStatusLabel,
} from "@/features/coproduction/lib/status";
import type { CoproductionSummary } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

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

// 마감이 이만큼 남으면 남은 날짜를 주황색으로
export const URGENT_DAYS = 3;

function CardProgress({ item }: { item: CoproductionSummary }) {
  const t = useT();
  if (item.status === "recruiting" && !item.closed) {
    // 목표 판정은 금액 기준이라 달성률로 막대를 채운다 (100% 넘으면 막대는 가득)
    const { funded, rate } = amountProgress(item);
    // 3일 이하로 남으면 게이지와 같은 주황색으로 (Figma b · 제작 · 목록 · 풀 스크롤)
    const urgent = item.daysLeft <= URGENT_DAYS;

    return (
      <View className="mt-1">
        <View className="flex-row items-end gap-1.5">
          <Text className="font-bold text-[15px] text-coral">{rate}%</Text>
          <Text className="mb-px flex-1 text-[12px] text-sub" numberOfLines={1}>
            {item.fundedText ?? t("{{amount}}원", { amount: funded.toLocaleString("ko-KR") })}
          </Text>
          <Text className={`mb-px font-bold text-[12px] ${urgent ? "text-coral" : "text-ink"}`}>
            {t("{{n}}일 남음", { n: item.daysLeft })}
          </Text>
        </View>
        <View className="mt-2">
          <ProgressLine ratio={rate / 100} color={colors.coral} />
        </View>
      </View>
    );
  }

  if (item.status === "paying" && !item.closed) {
    return (
      <View className="mt-2">
        <View className="flex-row justify-between">
          <Text className="font-bold text-[13px] text-navy">
            {t("{{total}}명 중 {{paid}}명 결제", {
              total: item.totalPeople,
              paid: item.paidPeople,
            })}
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
      // flex-1 을 주면 안드로이드에서 높이가 정해지지 않은 부모(가로 줄 · 목록 칸) 안에서 카드 높이가 0 이 되어 글자가 잘린다
      className="w-full"
    >
      <View className="aspect-square overflow-hidden rounded-xl bg-tint">
        <Image
          source={item.image}
          style={{ width: "100%", height: "100%" }}
          contentFit={item.imageFit}
          transition={150}
        />
        <ImageStatusPill
          kind={
            isRecruitClosed(item)
              ? "closed"
              : item.status === "recruiting"
                ? "recruiting"
                : "paying"
          }
        />
      </View>
      <Text className="mt-2.5 text-[12px] text-sub">{item.artistName}</Text>
      <Text className="font-medium text-[14px]" numberOfLines={1}>
        {item.title}
      </Text>
      <Text className="font-bold text-[14px]">{item.priceText ?? formatWon(item.price)}</Text>
      <CardProgress item={item} />
    </Pressable>
  );
}
