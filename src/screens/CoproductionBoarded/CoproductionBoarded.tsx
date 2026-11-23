import { router, useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BoardingPassCard from "@/features/coproduction/components/BoardingPassCard";
import BoatScene from "@/features/coproduction/components/BoatScene";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import { PAYMENT_METHODS } from "@/features/coproduction/api/paymentMethodMock";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import useMyBoarding from "@/features/coproduction/hooks/useMyBoarding";
import { estimateBoarding } from "@/features/coproduction/lib/boardingEstimate";
import type { CoproductionDetail } from "@/features/coproduction/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { shareMessage } from "@/shared/lib/share";

const formatDate = (iso: string) => iso.slice(0, 10).replaceAll("-", ".");

interface ResultContent {
  title: string;
  badge: string;
  chip?: string;
  dateLabel: string;
  estimatedTotal: number;
  message: string;
  mySeat?: number;
}

const getFilledSeats = (item: CoproductionDetail) =>
  Math.ceil(Math.min(1, item.currentQuantity / item.goalQuantity) * BOAT_SEAT_COUNT);

const getContent = (
  item: CoproductionDetail,
  mine: ReturnType<typeof useMyBoarding>,
  isWaitlist: boolean,
): ResultContent | null => {
  const countryLabel = COUNTRY_LABEL[MY_COUNTRY];
  const quantity = item.myQuantity ?? 0;
  const fallbackTotal = estimateBoarding(item, MY_COUNTRY, quantity, !isWaitlist)?.total ?? 0;

  if (isWaitlist) {
    if (!mine.waitlist) return null;

    const method = PAYMENT_METHODS.find(({ id }) => id === mine.waitlist?.paymentMethodId);

    return {
      title: `대기 ${mine.waitlist.waitNumber}번이에요`,
      badge: `대기 ${mine.waitlist.waitNumber}`,
      chip: `나 · 대기 ${mine.waitlist.waitNumber}번`,
      dateLabel: `대기일 ${formatDate(mine.waitlist.waitedAt)}`,
      estimatedTotal: mine.waitlist.estimatedTotal,
      message:
        method?.kind === "usdc"
          ? "자리가 나면 바로 알려드려요\nUSDC는 24시간 안에 결제해 주세요"
          : "자리가 나면 바로 알려드려요\n등록한 카드로 자동 결제돼요",
    };
  }

  const boatEstimate = estimateBoarding(item, MY_COUNTRY, 0);
  if (!item.boardingNumber || !boatEstimate) return null;

  const tierMessage = boatEstimate.nextTier
    ? `${boatEstimate.nextTier.minQuantity - boatEstimate.boatQuantity}개만 더 모이면 묶음 배송비가 내려가요`
    : `${countryLabel} 배가 가장 낮은 배송비 구간이에요`;

  return {
    title: "탑승했어요",
    badge: `No.${item.boardingNumber}`,
    dateLabel: `탑승일 ${formatDate(mine.boarding?.boardedAt ?? new Date().toISOString())}`,
    estimatedTotal: mine.boarding?.estimatedTotal ?? fallbackTotal,
    message: `${countryLabel} 배에 ${quantity}개를 실었어요\n${tierMessage}`,
    mySeat: Math.max(0, getFilledSeats(item) - 1),
  };
};

function ResultBody({ detail, isWaitlist }: { detail: CoproductionDetail; isWaitlist: boolean }) {
  const mine = useMyBoarding(detail);
  const { item } = mine;
  const content = getContent(item, mine, isWaitlist);

  if (!content) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-[14px] text-sub">
          {isWaitlist ? "대기 중인 공동제작이 아니에요" : "탑승한 공동제작이 아니에요"}
        </Text>
      </View>
    );
  }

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
          title={item.title}
          caption={`${item.artistName} 작가 · ${COUNTRY_LABEL[MY_COUNTRY]} · ${item.myQuantity ?? 0}개`}
          dateLabel={content.dateLabel}
          estimatedTotal={content.estimatedTotal}
        />
      </View>
      <View className="mt-4 flex-row items-center rounded-xl bg-card px-3 py-3">
        <Text className="flex-1 font-medium text-[13px] leading-[20px]">{content.message}</Text>
        <Pressable
          onPress={() => shareMessage(`JOGAKBO 공동제작 · ${item.title} 같이 타요`)}
          className="h-9 items-center justify-center rounded-full bg-navy px-5"
        >
          <Text className="font-bold text-[12px] text-white">공유하기</Text>
        </Pressable>
      </View>
      <View className="mt-auto gap-2 pb-5">
        <Pressable
          onPress={() =>
            router.replace({ pathname: "/tickets/[ticketId]", params: { ticketId: item.id } })
          }
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy"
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
  const { coproductionId = "", type } = useLocalSearchParams<{
    coproductionId: string;
    type?: string;
  }>();
  const { data, isPending } = useCoproductionQuery(coproductionId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="" />
      {isPending ? (
        <View className="px-5 pt-3">
          <Skeleton height={191} radius={14} />
        </View>
      ) : data ? (
        <ResultBody detail={data} isWaitlist={type === "waitlist"} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">공동제작을 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
