import { router } from "expo-router";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import LogoIcon from "@/assets/icons/common/logo.svg";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { colors } from "@/shared/theme/colors";

const AUTO_SKIP_MS = 2200;
// 환영 화면 배경 (디자인 지정 색)
const WELCOME_BG = "#F7F2E8";
// 번역 문장 안에서 이름 자리를 찾기 위한 표시 (화면에 나오지 않음)
const NAME_MARK = "\u0000";

// 팬 · 작가 모드 문구만 다르고 배치는 같다
const COPY = {
  fan: { line: "{{nickname}}님 또 오셨네요", sub: "오늘은 어떤 배에 탑승해 볼까요?" },
  artist: { line: "{{nickname}} 작가님 또 오셨네요", sub: "오늘은 어떤 배를 띄워 볼까요?" },
} as const;

export default function Welcome() {
  const t = useT();
  const nickname = useSessionStore((state) => state.user?.nickname);
  const mode = useSessionStore((state) => (state.mode === "artist" ? "artist" : "fan"));
  // 작가 모드로 로그인했으면 작가 홈, 아니면 팬 홈
  const home = mode === "artist" ? "/artist" : "/";
  const goHome = () => router.replace(home);
  const copy = COPY[mode];

  useEffect(() => {
    const timer = setTimeout(() => router.replace(home), AUTO_SKIP_MS);
    return () => clearTimeout(timer);
  }, [home]);

  // 언어마다 이름 위치가 달라서, 번역된 문장을 이름 자리에서 나눠 이름만 남색으로 칠한다
  const [before, after] = nickname
    ? t(copy.line, { nickname: NAME_MARK }).split(NAME_MARK)
    : [t("또 오셨네요"), undefined];

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1"
      style={{ backgroundColor: WELCOME_BG }}
    >
      <Pressable onPress={goHome} className="flex-1">
        <View className="h-14 items-end justify-center px-5">
          <Pressable onPress={goHome} hitSlop={8}>
            <Text className="text-[14px] text-sub underline">건너뛰기</Text>
          </Pressable>
        </View>
        {/* 글 덩어리는 화면 가운데, 글자는 왼쪽 정렬 */}
        <View className="flex-1 items-center justify-center px-8 pb-20">
          <View className="items-start">
            <Animated.View entering={FadeIn.duration(400)}>
              <LogoIcon width={177} height={36} />
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(300).duration(400)}>
              <Text className="mt-8 font-bold text-[22px] leading-[30px]">어서오세요</Text>
              <Text className="font-bold text-[22px] leading-[30px]">
                {before}
                {after !== undefined && (
                  <>
                    <Text className="font-bold text-[22px]" style={{ color: colors.navy }}>
                      {nickname}
                    </Text>
                    {after}
                  </>
                )}
              </Text>
              <Text className="mt-2 text-[14px]">{copy.sub}</Text>
            </Animated.View>
          </View>
        </View>
      </Pressable>
    </SafeAreaView>
  );
}
