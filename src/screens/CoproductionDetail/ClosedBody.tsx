import { router } from "expo-router";
import { ChevronRight, CircleCheck } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import BoatScene from "@/features/coproduction/components/BoatScene";
import OtherShipsRow from "@/features/coproduction/components/OtherShipsRow";
import { BOAT_SEAT_COUNT } from "@/features/coproduction/constants";
import useApproxWon from "@/shared/hooks/useApproxWon";
import { withApprox } from "@/shared/lib/approxWon";
import { amountProgress } from "@/features/coproduction/lib/status";
import type { CoproductionDetail } from "@/features/coproduction/types";
import { useFollowStore } from "@/features/follow/store/followStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";
import { useT } from "@/shared/i18n";

// 돌려받은 금액은 지갑 거래 기록에서 확인한다
const openWallet = () => router.push("/wallet");

function BottomButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View className="border-t border-line bg-paper px-5 pb-3 pt-3">
      <Pressable
        onPress={onPress}
        className="h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
      >
        <Text className="font-bold text-[16px] text-white">{label}</Text>
      </Pressable>
    </View>
  );
}

// 결제한 기록이 있으면 환불 안내를 보여 준다. 내림 환불은 아직 발송 전인 나라만 받고,
// 이미 발송된 나라(NO_REFUND)는 굿즈를 받으니 환불하지 않는다
const hasPaid = (item: CoproductionDetail) => Boolean(item.myPayment || item.myPaid);
const hasRefund = (item: CoproductionDetail) =>
  item.refundStatus !== "NO_REFUND" && Boolean(item.refundStatus || hasPaid(item));
const alreadyShipped = (item: CoproductionDetail) =>
  item.refundStatus === "NO_REFUND" && hasPaid(item);

function RemovedBody({ item }: { item: CoproductionDetail }) {
  // COMPLETED 가 아니면 (POLICY_PENDING 포함) 아직 진행 중이다
  const refunded = item.refundStatus === "COMPLETED";

  return (
    <View className="flex-1">
      <BackHeader title="" />
      <View className="flex-1 items-center px-5 pt-[120px]">
        <View className="h-[120px] w-[120px] rounded-full bg-line" />
        <Text className="mt-6 font-bold text-[18px]">내려간 공동제작이에요</Text>
        <Text className="mt-2 text-[13px] text-sub">
          운영 정책에 맞지 않아 공동제작이 내려갔어요
        </Text>
        {hasRefund(item) && refunded && (
          <Pressable
            onPress={openWallet}
            className="mt-14 w-full items-center rounded-xl bg-card px-4 py-4"
          >
            <Text className="font-bold text-[15px]">결제한 금액은 자동으로 돌려드렸어요</Text>
            <Text className="mt-1 text-[13px] text-sub">지갑에서 확인할 수 있어요</Text>
          </Pressable>
        )}
        {alreadyShipped(item) && (
          <View className="mt-14 w-full items-center rounded-xl bg-card px-4 py-4">
            <Text className="font-bold text-[15px]">이미 발송된 굿즈는 환불되지 않아요</Text>
            <Text className="mt-1 text-[13px] text-sub">
              환불은 아직 발송 전인 나라에만 돌려드려요
            </Text>
          </View>
        )}
        {hasRefund(item) && !refunded && (
          <View className="mt-14 w-full items-center rounded-xl bg-card px-4 py-4">
            <Text className="font-bold text-[15px]">환불을 진행하고 있어요</Text>
            <Text className="mt-1 text-[13px] text-sub">
              결제한 금액은 환불이 끝나면 알려드려요
            </Text>
          </View>
        )}
      </View>
      <BottomButton label="다른 공동제작 보기" onPress={() => router.replace("/coproduction")} />
    </View>
  );
}

function FailedBody({ item }: { item: CoproductionDetail }) {
  const t = useT();
  const approx = useApproxWon();
  const followingIds = useFollowStore((state) => state.followingIds);
  const toggleFollow = useFollowStore((state) => state.toggleFollow);
  const unpaid = item.closed === "unpaid";
  const refundAmount = item.myRefundAmount ?? item.myPayment?.amount ?? 0;
  // 환불 상태가 없으면(예전 응답) 기존처럼 완료로 본다
  const refunded = !item.refundStatus || item.refundStatus === "COMPLETED";
  // 목표 미달은 금액 기준으로 판정한다
  const amount = amountProgress(item);
  const hasAmount = item.goalAmount !== undefined;
  const filledSeats = Math.ceil(
    Math.min(1, unpaid ? (item.paidPeople ?? 0) / (item.totalPeople ?? 1) : amount.rate / 100) *
      BOAT_SEAT_COUNT,
  );

  const subscribe = () => {
    if (!followingIds.includes(item.artistId)) toggleFollow(item.artistId);
    useToastStore
      .getState()
      .show(t("{{name}} 작가의 다음 배 소식을 알려드릴게요", { name: item.artistName }));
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
            ? t("결제 기한까지 모두 결제되지 않았어요 ({{total}}명 중 {{paid}}명 결제)", {
                total: item.totalPeople,
                paid: item.paidPeople,
              })
            : hasAmount
              ? t("마감까지 목표 금액이 모이지 않았어요 ({{funded}}/{{goal}})", {
                  funded: item.fundedText ?? formatWon(amount.funded),
                  goal: item.goalText ?? formatWon(amount.goal),
                })
              : t("마감까지 목표 수량이 모이지 않았어요 ({{current}}/{{goal}}개)", {
                  current: item.currentQuantity,
                  goal: item.goalQuantity,
                })}
        </Text>
        {unpaid && refundAmount > 0 && (
          <View className="mx-5 mt-6 flex-row gap-2.5 rounded-xl bg-[#E4EEE6] px-4 py-4">
            <CircleCheck size={22} color="#FFFFFF" fill="#C9A23A" />
            <View className="flex-1">
              <Text className="font-bold text-[15px] leading-[22px]">
                {t("결제한 금액 {{amount}}은", {
                  amount: withApprox(formatWon(refundAmount), approx(refundAmount)),
                })}
                {/* 실제 환불이 끝나기 전에는 '돌려드렸어요'라고 하지 않는다 */}
                {"\n"}
                {refunded ? "자동으로 돌려드렸어요" : "돌려드리고 있어요 · 끝나면 알려드려요"}
              </Text>
              {refunded && (
                <Pressable onPress={openWallet} className="mt-1 flex-row items-center self-end">
                  <Text className="text-[13px] text-navy">지갑에서 확인</Text>
                  <ChevronRight size={14} color="#3F4A7C" />
                </Pressable>
              )}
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
