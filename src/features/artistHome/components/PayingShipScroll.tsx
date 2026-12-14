import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import ScrollFrame from "@/assets/icons/artist/home/scroll-frame.svg";
import usePaymentReminder from "@/features/artistHome/hooks/usePaymentReminder";
import {
  canSendReminder,
  cooldownUntilFromError,
  reminderNextAt,
  reminderResultMessage,
} from "@/features/artistHome/lib/reminderResult";
import type { PayingShipTodo } from "@/features/artistHome/types";
import { hoursUntil, remainingLabel } from "@/features/artistMode/lib/serverMap";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { useGetMyProject } from "@/shared/api/generated/artist-project-studio/artist-project-studio";
import { STALE_TIME } from "@/shared/api/queryClient";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { useT } from "@/shared/i18n";

const FRAME_WIDTH = 371.875;
const FRAME_HEIGHT = 224;
const REMIND_COOLDOWN_HOURS = 12;

interface PayingShipScrollProps {
  ship: PayingShipTodo;
  onPress?: () => void;
}

export default function PayingShipScroll({ ship, onPress }: PayingShipScrollProps) {
  const t = useT();
  const [width, setWidth] = useState(FRAME_WIDTH);
  const height = (width * FRAME_HEIGHT) / FRAME_WIDTH;
  const showToast = useToastStore((state) => state.show);
  const reminder = usePaymentReminder();
  // 요청 중 연속 클릭 막기 (isPending 이 반영되기 전 두 번째 탭까지)
  const sending = useRef(false);
  const [localNextAt, setLocalNextAt] = useState<string>();
  // 전체·결제 인원은 관리 상세에서 받는다 (홈 할 일 응답에는 결제 대기 수만 있다)
  const { data: counts } = useGetMyProject(Number(ship.id), undefined, {
    query: {
      staleTime: STALE_TIME.short,
      select: (detail) => ({
        total: detail.participantCount ?? 0,
        paid: detail.paidCount ?? 0,
      }),
    },
  });

  const waitingPeople = ship.pendingPeople;
  const totalPeople = counts?.total ?? waitingPeople;
  const paidPeople = counts?.paid ?? 0;
  const progress = totalPeople > 0 ? paidPeople / totalPeople : 0;
  const nextAt = localNextAt ?? ship.nextReminderAvailableAt;
  const cooldown = hoursUntil(nextAt);
  const remindable = canSendReminder({
    pendingPeople: waitingPeople,
    canRemind: ship.canRemind,
    paymentDeadline: ship.paymentDeadline,
    nextReminderAvailableAt: nextAt,
  });
  const blocked = !remindable || reminder.isPending;
  const left = remainingLabel(ship.paymentDeadline);
  const deadlineText =
    left === t("마감됨") ? t("결제 마감") : left ? t("{{left}} 남음", { left }) : "";

  const onRemind = async () => {
    if (blocked || sending.current) return;
    sending.current = true;
    try {
      const result = await reminder.mutateAsync(ship.id);
      setLocalNextAt(reminderNextAt(result));
      showToast(reminderResultMessage(result));
    } catch (error) {
      // 12시간 제한(429)이면 남은 시간 동안 버튼을 막는다
      const until = cooldownUntilFromError(error);
      if (until) setLocalNextAt(until);
      showToast(getApiErrorMessage(error, "알림을 보내지 못했어요"));
    } finally {
      sending.current = false;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height }}
      accessibilityLabel={t("{{title}} 결제 진행 중", { title: ship.title })}
    >
      <ScrollFrame width={width} height={height} />
      <View
        className="absolute justify-between"
        style={{ left: "9.7%", right: "9.4%", top: "12.5%", bottom: "15.6%" }}
      >
        <View>
          <View className="flex-row items-center justify-between">
            <Text className="font-medium text-[13px] text-terra">결제 진행 중</Text>
            <Text className="font-medium text-[13px] text-terra">{deadlineText}</Text>
          </View>
          <Text className="mt-1.5 font-bold text-[17px]" numberOfLines={1}>
            {ship.title}
          </Text>
          <View className="mt-2 h-2.5 overflow-hidden rounded-full bg-paper">
            <View
              className="h-full rounded-full bg-navy"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </View>
          <View className="mt-1.5 flex-row items-center justify-between">
            <Text className="font-medium text-[14px]">
              {t("{{total}}명 중 {{paid}}명 결제", { total: totalPeople, paid: paidPeople })}
            </Text>
            <Text className="text-[13px] text-sub">
              {t("결제 대기 {{people}}명 · {{n}}개", {
                people: waitingPeople,
                n: ship.pendingQuantity,
              })}
            </Text>
          </View>
        </View>
        {waitingPeople > 0 && (
          <Pressable
            onPress={onRemind}
            disabled={blocked}
            className={`h-[42px] items-center justify-center rounded-full ${blocked ? "bg-[#A9AECB]" : "bg-navy active:bg-navy-pressed"}`}
            accessibilityHint={t("보낸 뒤 {{n}}시간 동안은 다시 보낼 수 없어요", {
              n: REMIND_COOLDOWN_HOURS,
            })}
          >
            <Text className="font-bold text-[12px] text-white">
              {cooldown > 0
                ? t("알림 보냈어요 · {{n}}시간 뒤 다시 보낼 수 있어요", { n: cooldown })
                : !remindable
                  ? "지금은 다시 알릴 수 없어요"
                  : t("결제 대기 {{n}}명에게 다시 알리기", { n: waitingPeople })}
            </Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}
