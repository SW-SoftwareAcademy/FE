import type { BottomTabBarProps } from "expo-router/tabs";
import type { FC } from "react";
import { useEffect } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Path, type SvgProps } from "react-native-svg";
import NavArtistActiveIcon from "@/assets/icons/common/nav-user-artist-active.svg";
import NavArtistIcon from "@/assets/icons/common/nav-user-artist.svg";
import NavCoproductionIcon from "@/assets/icons/common/nav-user-coproduction.svg";
import NavMypageIcon from "@/assets/icons/common/nav-user-mypage.svg";
import NavTicketIcon from "@/assets/icons/common/nav-user-ticket.svg";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/theme/colors";

const NOTCH_HALF = 62;

const buildWavePath = (width: number, center: number) =>
  [
    `M0 30H${center - NOTCH_HALF}`,
    `C${center - 46} 30 ${center - 42} 34 ${center - 35} 45`,
    `C${center - 25} 62 ${center - 15} 70 ${center} 70`,
    `C${center + 15} 70 ${center + 25} 62 ${center + 35} 45`,
    `C${center + 42} 34 ${center + 46} 30 ${center + NOTCH_HALF} 30`,
    `H${width}V${TAB_BAR_HEIGHT}H0V30Z`,
  ].join("");
const INDICATOR_SIZE = 58;

export type TabItems = Record<
  string,
  {
    label: string;
    Icon: FC<SvgProps>;
    width: number;
    height: number;
    // 활성(빨간 원 안) 아이콘이 따로 있으면 (예: 조각보는 Figma 색 그대로)
    ActiveIcon?: FC<SvgProps>;
    // 활성 아이콘 크기 (없으면 26x26)
    activeWidth?: number;
    activeHeight?: number;
  }
>;

const USER_TAB_ITEMS: TabItems = {
  // Figma '조각보' · '나루터' (와이어프레임 로우 1424:63744 · 1424:63750)
  "(main)": {
    label: "조각보",
    Icon: NavArtistIcon,
    ActiveIcon: NavArtistActiveIcon,
    width: 26,
    height: 26,
  },
  coproduction: {
    label: "나루터",
    Icon: NavCoproductionIcon,
    width: 38,
    height: 18,
    activeWidth: 34,
    activeHeight: 16,
  },
  ticket: { label: "내 뱃표", Icon: NavTicketIcon, width: 24, height: 26 },
  mypage: { label: "마이페이지", Icon: NavMypageIcon, width: 24, height: 26 },
};

interface TabBarProps extends BottomTabBarProps {
  items?: TabItems;
  badges?: Record<string, number>;
}

export default function TabBar({
  state,
  emitter,
  navigateToTab,
  items: TAB_ITEMS = USER_TAB_ITEMS,
  badges = {},
}: TabBarProps) {
  const { width } = useWindowDimensions();
  const tabWidth = width / state.routes.length;
  const center = tabWidth * state.index + tabWidth / 2;
  const ActiveTab = TAB_ITEMS[state.routes[state.index].name];

  const offset = useSharedValue(center);

  useEffect(() => {
    offset.value = withTiming(center, { duration: 250 });
  }, [center, offset]);

  const waveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value - width }],
  }));

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value - INDICATOR_SIZE / 2 }],
  }));

  return (
    <View
      className="absolute inset-x-0 bottom-0 overflow-hidden"
      style={{ height: TAB_BAR_HEIGHT }}
      pointerEvents="box-none"
    >
      <Animated.View
        style={[{ position: "absolute", left: 0, top: 0 }, waveStyle]}
        pointerEvents="none"
      >
        <Svg width={width * 2} height={TAB_BAR_HEIGHT}>
          <Path
            d={buildWavePath(width * 2, width)}
            fill="rgba(26, 31, 38, 0.06)"
            transform="translate(0, -3)"
          />
          <Path d={buildWavePath(width * 2, width)} fill={colors.wave} />
        </Svg>
      </Animated.View>
      <View className="absolute inset-x-0 bottom-0 top-[30px] flex-row">
        {state.routes.map((route, index) => {
          const item = TAB_ITEMS[route.name];
          if (!item) return null;

          const focused = state.index === index;
          const { Icon } = item;

          return (
            <Pressable
              key={route.key}
              className="flex-1 items-center"
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={item.label}
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });

                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
            >
              <View className="mt-[15px] h-6 items-center justify-center">
                {!focused && (
                  <Icon width={item.width} height={item.height} color={colors["nav-off"]} />
                )}
                {!focused && (badges[route.name] ?? 0) > 0 && (
                  <View className="absolute -top-[7px] left-[17px] h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terra px-1">
                    <Text className="font-bold text-[11px] leading-[14px] text-white">
                      {badges[route.name]}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                className={`mt-2 text-[12px] ${focused ? "font-bold text-white" : "font-medium text-nav-off"}`}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Animated.View
        style={[
          {
            position: "absolute",
            left: 0,
            top: 4,
            width: INDICATOR_SIZE,
            height: INDICATOR_SIZE,
            borderRadius: INDICATOR_SIZE / 2,
            backgroundColor: colors.terra,
            alignItems: "center",
            justifyContent: "center",
          },
          indicatorStyle,
        ]}
        pointerEvents="none"
      >
        {ActiveTab &&
          (ActiveTab.ActiveIcon ? (
            <ActiveTab.ActiveIcon
              width={ActiveTab.activeWidth ?? 26}
              height={ActiveTab.activeHeight ?? 26}
            />
          ) : (
            <ActiveTab.Icon
              width={ActiveTab.activeWidth ?? 26}
              height={ActiveTab.activeHeight ?? 26}
              color="#FFFFFF"
            />
          ))}
      </Animated.View>
    </View>
  );
}
