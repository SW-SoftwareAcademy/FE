import { router, useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BoardingPassCard from "@/features/coproduction/components/BoardingPassCard";
import BoatScene from "@/features/coproduction/components/BoatScene";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
import type { CoproductionDetail } from "@/features/coproduction/types";
import { toDotDate } from "@/features/ticket/lib/ticketDate";
import useShareProject from "@/features/coproduction/hooks/useShareProject";
import type { BoardingResponse } from "@/shared/api/generated/model";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, type CountryCode, MY_COUNTRY } from "@/shared/constants/country";
import { useT } from "@/shared/i18n";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";

interface ResultContent {
  title: string;
  badge: string;
  chip?: string;
  dateLabel: string;
  estimatedTotal: number;
  message: string;
  mySeat?: number;
}

// 목표 달성은 금액 기준이라 달성률을 먼저 쓰고, 없을 때만 수량으로 채운다
const getFilledSeats = (item: CoproductionDetail) => {
  const ratio =
    item.achievementRate !== undefined
      ? item.achievementRate / 100
      : item.goalQuantity > 0
        ? item.currentQuantity / item.goalQuantity
        : 0;
  return Math.ceil(Math.min(1, ratio) * BOAT_SEAT_COUNT);
};

const getContent = (
  item: CoproductionDetail,
  result: BoardingResponse,
  isWaitlist: boolean,
  t: ReturnType<typeof useT>,
): ResultContent => {
  const countryLabel = t(
    COUNTRY_LABEL[result.countryCode as CountryCode] ?? COUNTRY_LABEL[MY_COUNTRY],
  );
  const date = toDotDate(result.boardedAt) ?? "-";
  const estimatedTotal = result.estimatedAmount ?? 0;

  if (isWaitlist) {
    return {
      title: t("대기 {{n}}번이에요", { n: result.waitingNumber }),
      badge: t("대기 {{n}}", { n: result.waitingNumber }),
      chip: t("나 · 대기 {{n}}번", { n: result.waitingNumber }),
      dateLabel: t("대기일 {{date}}", { date }),
      estimatedTotal,
      message: "자리가 나면 바로 알려드려요\n알림을 받으면 기한 안에 결제해 주세요",
    };
  }

  const nextTier = result.quantityToNextShippingTier;
  const tierMessage =
    nextTier === undefined
      ? ""
      : nextTier > 0
        ? `\n${t("{{n}}개만 더 모이면 묶음 배송비가 내려가요", { n: nextTier })}`
        : `\n${t("{{country}} 배가 가장 낮은 배송비 구간이에요", { country: countryLabel })}`;

  return {
    title: "탑승했어요",
    badge: `No.${result.boardingNumber}`,
    dateLabel: t("탑승일 {{date}}", { date }),
    estimatedTotal,
    message: `${t("{{country}} 배에 {{n}}개를 실었어요", { country: countryLabel, n: result.quantity ?? 0 })}${tierMessage}`,
    mySeat: Math.max(0, getFilledSeats(item) - 1),
  };
};

function ResultBody({
  item,
  result,
  isWaitlist,
}: {
  item: CoproductionDetail;
  result: BoardingResponse | undefined;
  isWaitlist: boolean;
}) {
  const t = useT();
  const shareProject = useShareProject(item.id);
  if (!result?.participationId) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-[14px] text-sub">
          {isWaitlist ? "대기 중인 공동제작이 아니에요" : "탑승한 공동제작이 아니에요"}
        </Text>
      </View>
    );
  }

  const content = getContent(item, result, isWaitlist, t);
  const countryLabel = t(
    COUNTRY_LABEL[result.countryCode as CountryCode] ?? COUNTRY_LABEL[MY_COUNTRY],
  );

  return (
    <View className="flex-1 px-5">
      <View className="mt-3 overflow-hidden rounded-[14px]">
        <BoatScene filledSeats={getFilledSeats(item)} mySeat={content.mySeat} />
        {content.chip && (
          <View className="absolute left-3 top-3 rounded-lg bg-card px-2.5 py-1">
            <Text className="font-bold text-[12px]">{content.chip}</Text>
          </View>
        )}
      </View>
      <Text className="mt-5 text-center font-bold text-[22px]">{content.title}</Text>
      <View className="mt-6">
        <BoardingPassCard
          badge={content.badge}
          title={result.projectTitle ?? item.title}
          caption={t("{{name}} 작가 · {{country}} · {{n}}개", {
            name: result.artistName ?? item.artistName,
            country: countryLabel,
            n: result.quantity ?? 0,
          })}
          dateLabel={content.dateLabel}
          estimatedTotal={content.estimatedTotal}
          estimatedTotalText={formatPriceDisplay(result.displayEstimatedAmount)}
        />
      </View>
      <View className="mt-4 flex-row items-center rounded-xl bg-card px-3 py-3">
        <Text className="flex-1 font-medium text-[13px] leading-[20px]">{content.message}</Text>
        <Pressable
          onPress={() =>
            shareProject(t("JOGAKBO 공동제작 · {{title}} 같이 타요", { title: item.title }))
          }
          className="h-9 items-center justify-center rounded-full bg-navy px-5 active:bg-navy-pressed"
        >
          <Text className="font-bold text-[12px] text-white">공유하기</Text>
        </Pressable>
      </View>
      <View className="mt-auto gap-2 pb-5">
        <Pressable
          onPress={() =>
            router.replace({
              pathname: "/tickets/[ticketId]",
              params: { ticketId: String(result.participationId) },
            })
          }
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
        >
          <Text className="font-bold text-[15px] text-white">내 뱃표 보기</Text>
        </Pressable>
        <Pressable
          onPress={() => router.replace("/coproduction")}
          className="h-12 items-center justify-center rounded-[10px] bg-line"
        >
          <Text className="font-bold text-[15px]">계속 둘러보기</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function CoproductionBoarded() {
  const {
    coproductionId = "",
    participationId = "",
    type,
  } = useLocalSearchParams<{
    coproductionId: string;
    participationId?: string;
    type?: string;
  }>();
  const { data, isPending } = useCoproductionQuery(coproductionId);
  const result = useBoardingStore((state) => state.results[participationId]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="" />
      {isPending ? (
        <View className="px-5 pt-3">
          <Skeleton height={191} radius={14} />
        </View>
      ) : data ? (
        <ResultBody
          item={data}
          result={result}
          isWaitlist={type === "waitlist" || result?.type === "WAITING"}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">공동제작을 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
