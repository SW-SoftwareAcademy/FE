import { router } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useArtistIdentity from "@/features/artistMode/hooks/useArtistIdentity";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function ArtistHomePlaceholder() {
  const { artistName, todoCount } = useArtistIdentity();
  const setMode = useSessionStore((state) => state.setMode);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center px-5">
        <Text className="font-bold text-[20px]">{artistName} 작가님, 작가 모드예요</Text>
        <Text className="mt-2 text-center text-[13px] leading-[20px] text-sub">
          오늘 할 일 {todoCount}건이 기다리고 있어요{"\n"}작가 홈은 다음 작업에서 열려요
        </Text>
      </View>
      <View className="px-5 pb-3">
        <Button
          label="팬 모드로 돌아가기"
          variant="outline"
          onPress={() => {
            setMode("fan");
            router.replace("/mypage");
          }}
        />
      </View>
    </SafeAreaView>
  );
}
