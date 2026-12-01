import { useEffect, useRef, useState } from "react";
import { type LayoutChangeEvent, Pressable, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Text from "@/shared/components/ui/Text";

interface TopTabsProps<T extends string> {
  tabs: readonly { key: T; label: string; badge?: number }[];
  activeKey: T;
  onChange: (key: T) => void;
  // 탭을 같은 너비로 나누고 글자를 가운데 둔다 (작가 프로필·공동제작 상세)
  fill?: boolean;
  className?: string;
}

type Box = { x: number; width: number };

const SLIDE = { duration: 220, easing: Easing.out(Easing.cubic) };

export default function TopTabs<T extends string>({
  tabs,
  activeKey,
  onChange,
  fill = false,
  className = "",
}: TopTabsProps<T>) {
  // 탭 칸 위치와 칸 안 글자 위치를 따로 재서 밑줄을 글자 너비에 맞춘다
  const [cells, setCells] = useState<Partial<Record<T, Box>>>({});
  const [labels, setLabels] = useState<Partial<Record<T, Box>>>({});
  const left = useSharedValue(0);
  const width = useSharedValue(0);
  const placed = useRef(false);

  const cell = cells[activeKey];
  const label = labels[activeKey];
  const targetX = cell && label ? cell.x + label.x : undefined;
  const targetW = label?.width;

  useEffect(() => {
    if (targetX === undefined || targetW === undefined) return;
    if (!placed.current) {
      left.value = targetX;
      width.value = targetW;
      placed.current = true;
      return;
    }
    left.value = withTiming(targetX, SLIDE);
    width.value = withTiming(targetW, SLIDE);
  }, [targetX, targetW, left, width]);

  // 웹에서는 Animated.View 에 움직이는 값만 남으므로 위치·색은 바깥/안쪽 View 가 맡는다
  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: left.value }],
    width: width.value,
  }));

  const measure =
    (setter: typeof setCells, key: T) =>
    ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
      setter((prev) => {
        const old = prev[key];
        if (old && old.x === layout.x && old.width === layout.width) return prev;
        return { ...prev, [key]: { x: layout.x, width: layout.width } };
      });
    };

  return (
    <View className={`bg-paper ${className}`}>
      <View className={fill ? "flex-row" : "flex-row gap-10 px-5"}>
        {tabs.map((tab) => {
          const active = tab.key === activeKey;

          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              onLayout={measure(setCells, tab.key)}
              className={fill ? "flex-1 items-center pb-[13px] pt-2.5" : "pb-3 pt-2.5"}
            >
              <View onLayout={measure(setLabels, tab.key)} className="flex-row items-center gap-1">
                <Text
                  className={`text-[16px] ${fill ? "leading-[19px]" : ""} ${active ? "font-bold text-ink" : "font-medium text-sub"}`}
                >
                  {tab.label}
                </Text>
                {(tab.badge ?? 0) > 0 && (
                  <View className="h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terra px-1">
                    <Text className="font-bold text-[11px] leading-[14px] text-white">
                      {tab.badge}
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
      <View className="h-1 bg-line" />
      <View pointerEvents="none" className="absolute bottom-0 left-0 right-0 h-1">
        <Animated.View style={indicatorStyle}>
          <View className="h-1 bg-ink" />
        </Animated.View>
      </View>
    </View>
  );
}
