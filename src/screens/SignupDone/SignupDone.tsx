import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useNotificationStore } from "@/shared/stores/notificationStore";

export default function SignupDone() {
  const { role } = useLocalSearchParams<{ role?: string }>();
  const enableNotification = useNotificationStore((state) => state.enable);
  const isArtist = role === "artist";

  useEffect(() => {
    enableNotification();
  }, [enableNotification]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center px-5">
        <Text className="text-center font-bold text-[20px]">
          {isArtist ? "가입했어요 · 작가 승인 심사 중이에요" : "탑승 준비 완료"}
        </Text>
        <Text className="mt-3 text-center text-[14px] leading-[22px] text-sub">
          {isArtist
            ? "보내주신 SNS·포트폴리오를 확인하고 있어요\n결과는 1~3일 안에 알림으로 알려드려요"
            : "좋아하는 작가의 공동제작에 탑승해 보세요"}
        </Text>
      </View>
      <View className="px-5 pb-3">
        {isArtist && (
          <View className="mb-3 rounded-xl bg-card px-4 py-3">
            <Text className="text-center text-[13px] text-sub">
              승인 전에는 팬과 같은 화면을 이용할 수 있어요
            </Text>
          </View>
        )}
        <Button label="공동제작 둘러보기" onPress={() => router.replace("/coproduction")} />
      </View>
    </SafeAreaView>
  );
}
