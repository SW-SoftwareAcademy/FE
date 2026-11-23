import { router } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useArtistIdentity from "@/features/artistMode/hooks/useArtistIdentity";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useSessionStore } from "@/shared/stores/sessionStore";

export default function ArtistAccountPlaceholder() {
  const { artistName } = useArtistIdentity();
  const setMode = useSessionStore((state) => state.setMode);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center px-5">
        <Text className="font-bold text-[17px]">{artistName} 작가님의 내 계정</Text>
        <Text className="mt-1 text-[13px] text-sub">준비 중이에요</Text>
      </View>
      <View className="px-5" style={{ paddingBottom: TAB_BAR_HEIGHT + 16 }}>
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
