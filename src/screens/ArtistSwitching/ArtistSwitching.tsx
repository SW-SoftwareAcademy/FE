import { router } from "expo-router";
import { Presentation } from "lucide-react-native";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { SWITCHING_MS } from "@/features/artistMode/constants";
import useArtistIdentity from "@/features/artistMode/hooks/useArtistIdentity";
import Text from "@/shared/components/ui/Text";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function ArtistSwitching() {
  const { artistName } = useArtistIdentity();
  const setMode = useSessionStore((state) => state.setMode);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMode("artist");
      router.replace("/artist");
    }, SWITCHING_MS);
    return () => clearTimeout(timer);
  }, [setMode]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center">
        <Animated.View entering={FadeIn.duration(300)} style={{ alignItems: "center" }}>
          <View className="h-24 w-24 items-center justify-center rounded-full bg-navy">
            <Presentation size={36} color="#FFFFFF" />
          </View>
          <Text className="mt-6 font-bold text-[17px]">작가 모드로 바꾸는 중</Text>
          <Text className="mt-2 text-[13px] text-sub">{artistName}</Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
