import { router } from "expo-router";
import { ChevronRight, CircleCheck } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import BoatScene from "@/features/coproduction/components/BoatScene";
import OtherShipsRow from "@/features/coproduction/components/OtherShipsRow";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import { toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import type { CoproductionDetail } from "@/features/coproduction/types";
import { useFollowStore } from "@/features/follow/store/followStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";

const showWalletToast = () => useToastStore.getState().show("지갑 화면은 준비 중이에요");

function BottomButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View className="border-t border-line bg-paper px-5 pb-3 pt-3">
      <Pressable
        onPress={onPress}
        className="h-[52px] items-center justify-center rounded-[10px] bg-navy"
      >
        <Text className="font-bold text-[16px] text-white">{label}</Text>
      </Pressable>
    </View>
  );
}

function RemovedBody({ item }: { item: CoproductionDetail }) {
  return (
    <View className="flex-1">
      <BackHeader title="" />
      <View className="flex-1 items-center px-5 pt-[120px]">
        <View className="h-[120px] w-[120px] rounded-full bg-line" />
        <Text className="mt-6 font-bold text-[18px]">내려간 공동제작이에요</Text>
        <Text className="mt-2 text-[13px] text-sub">
          운영 정책에 맞지 않아 공동제작이 내려갔어요
        </Text>
        {item.myPayment && (
          <Pressable
            onPress={showWalletToast}
            className="mt-14 w-full items-center rounded-xl bg-card px-4 py-4"
          >
            <Text className="font-bold text-[15px]">결제한 금액은 자동으로 돌려드렸어요</Text>
            <Text className="mt-1 text-[13px] text-sub">지갑에서 확인할 수 있어요</Text>
          </Pressable>
        )}
      </View>
      <BottomButton label="다른 공동제작 보기" onPress={() => router.replace("/coproduction")} />
    </View>
  );
}

function FailedBody({ item }: { item: CoproductionDetail }) {
  const followingIds = useFollowStore((state) => state.followingIds);
  const toggleFollow = useFollowStore((state) => state.toggleFollow);
  const unpaid = item.closed === "unpaid";
  const filledSeats = Math.ceil(
    Math.min(
      1,
      unpaid
        ? (item.paidPeople ?? 0) / (item.totalPeople ?? 1)
        : item.currentQuantity / item.goalQuantity,
    ) * BOAT_SEAT_COUNT,
  );

  const subscribe = () => {
    if (!followingIds.includes(item.artistId)) toggleFollow(item.artistId);
    useToastStore.getState().show(`${item.artistName} 작가의 다음 배 소식을 알려드릴게요`);
  };

  return (
    <View className="flex-1">
      <BackHeader title="" />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View
          className="mx-5 mt-2 overflow-hidden rounded-[14px] pt-5"
          style={{ backgroundColor: "#F6F2E8" }}
        >
          <BoatScene filledSeats={filledSeats} docked />
        </View>
        <Text className="mt-6 text-center font-bold text-[22px]">이번 배는 출항하지 못했어요</Text>
        <Text className="mt-2 text-center text-[13px]">
          {unpaid
            ? `결제 기한까지 모두 결제되지 않았어요 (${item.totalPeople}명 중 ${item.paidPeople}명 결제)`
            : `마감까지 목표 수량이 모이지 않았어요 (${item.currentQuantity}/${item.goalQuantity}개)`}
        </Text>
        {unpaid && item.myPayment && (
          <View className="mx-5 mt-6 flex-row gap-2.5 rounded-xl bg-[#E4EEE6] px-4 py-4">
            <CircleCheck size={22} color="#FFFFFF" fill="#C9A23A" />
            <View className="flex-1">
              <Text className="font-bold text-[15px] leading-[22px]">
                결제한 금액 {formatWon(item.myPayment.amount)}({toApproxUsd(item.myPayment.amount)}
                )은
                {"\n"}자동으로 돌려드렸어요
              </Text>
              <Pressable onPress={showWalletToast} className="mt-1 flex-row items-center self-end">
                <Text className="text-[13px] text-navy">지갑에서 확인</Text>
                <ChevronRight size={14} color="#3F4A7C" />
              </Pressable>
            </View>
          </View>
        )}
        <View className="mt-8">
          <OtherShipsRow
            artistId={item.artistId}
            artistName={item.artistName}
            excludeId={item.id}
          />
        </View>
      </ScrollView>
      <BottomButton label="다음 배 소식 받기" onPress={subscribe} />
    </View>
  );
}

export default function ClosedBody({ item }: { item: CoproductionDetail }) {
  if (item.closed === "removed") return <RemovedBody item={item} />;

  return <FailedBody item={item} />;
}
