import { router } from "expo-router";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import LogoIcon from "@/assets/icons/common/logo.svg";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";

const AUTO_SKIP_MS = 2200;

export default function Welcome() {
  const t = useT();
  const nickname = useSessionStore((state) => state.user?.nickname);
  // 작가 모드로 로그인했으면 작가 홈, 아니면 팬 홈
  const home = useSessionStore((state) => (state.mode === "artist" ? "/artist" : "/"));
  const goHome = () => router.replace(home);

  useEffect(() => {
    const timer = setTimeout(() => router.replace(home), AUTO_SKIP_MS);
    return () => clearTimeout(timer);
  }, [home]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <Pressable onPress={goHome} className="flex-1">
        <View className="h-14 items-end justify-center px-5">
          <Pressable onPress={goHome} hitSlop={8}>
            <Text className="text-[14px] text-sub underline">건너뛰기</Text>
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center pb-20">
          <Animated.View entering={FadeIn.duration(400)}>
            <LogoIcon width={177} height={36} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(300).duration(400)} className="items-center">
            <Text className="mt-8 font-bold text-[20px]">
              {nickname
                ? t("{{nickname}}님, 다시 만나 반가워요", { nickname })
                : "다시 만나 반가워요"}
            </Text>
            <Text className="mt-2 text-[14px] text-sub">오늘은 어떤 배에 탑승해 볼까요?</Text>
          </Animated.View>
        </View>
      </Pressable>
    </SafeAreaView>
  );
}
