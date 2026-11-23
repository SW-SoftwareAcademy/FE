import { useState } from "react";
import { Pressable, View } from "react-native";
import ScrollFrame from "@/assets/icons/artist/home/scroll-frame.svg";
import {
  remainingCooldownHours,
  REMIND_COOLDOWN_HOURS,
  useRemindStore,
} from "@/features/artistHome/store/remindStore";
import type { PayingShipTodo } from "@/features/artistHome/types";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";

const FRAME_WIDTH = 371.875;
const FRAME_HEIGHT = 224;

interface PayingShipScrollProps {
  ship: PayingShipTodo;
  onPress?: () => void;
}

export default function PayingShipScroll({ ship, onPress }: PayingShipScrollProps) {
  const [width, setWidth] = useState(FRAME_WIDTH);
  const height = (width * FRAME_HEIGHT) / FRAME_WIDTH;
  const remindedAt = useRemindStore((state) => state.remindedAt[ship.id]);
  const remind = useRemindStore((state) => state.remind);
  const showToast = useToastStore((state) => state.show);

  const waitingPeople = ship.totalPeople - ship.paidPeople;
  const progress = ship.totalPeople > 0 ? ship.paidPeople / ship.totalPeople : 0;
  const [now, setNow] = useState(() => Date.now());
  const cooldown = remainingCooldownHours(remindedAt, now);

  const onRemind = () => {
    remind(ship.id);
    setNow(Date.now());
    showToast(`결제 대기 ${waitingPeople}명에게 알림을 보냈어요`);
  };

  return (
    <Pressable
      onPress={onPress}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height }}
      accessibilityLabel={`${ship.title} 결제 진행 중`}
    >
      <ScrollFrame width={width} height={height} />
      <View
        className="absolute justify-between"
        style={{ left: "9.7%", right: "9.4%", top: "12.5%", bottom: "15.6%" }}
      >
        <View>
          <View className="flex-row items-center justify-between">
            <Text className="font-medium text-[13px] text-terra">결제 진행 중</Text>
            <Text className="font-medium text-[13px] text-terra">{ship.remainingLabel} 남음</Text>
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
              {ship.totalPeople}명 중 {ship.paidPeople}명 결제
            </Text>
            <Text className="text-[13px] text-sub">
              결제 대기 {waitingPeople}명 · {ship.waitingQuantity}개
            </Text>
          </View>
        </View>
        {waitingPeople > 0 && (
          <Pressable
            onPress={onRemind}
            disabled={cooldown > 0}
            className={`h-[42px] items-center justify-center rounded-full ${cooldown > 0 ? "bg-[#A9AECB]" : "bg-navy"}`}
            accessibilityHint={`보낸 뒤 ${REMIND_COOLDOWN_HOURS}시간 동안은 다시 보낼 수 없어요`}
          >
            <Text className="font-bold text-[12px] text-white">
              {cooldown > 0
                ? `알림 보냈어요 · ${cooldown}시간 뒤 다시 보낼 수 있어요`
                : `결제 대기 ${waitingPeople}명에게 다시 알리기`}
            </Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}
