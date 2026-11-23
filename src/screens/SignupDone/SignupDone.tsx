import { router } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useNotificationStore } from "@/shared/stores/notificationStore";

export default function SignupDone() {
  const enableNotification = useNotificationStore((state) => state.enable);

  useEffect(() => {
    enableNotification();
  }, [enableNotification]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center px-5">
        <Text className="font-bold text-[20px]">탑승 준비 완료</Text>
        <Text className="mt-3 text-[14px] text-sub">좋아하는 작가의 공동제작에 탑승해 보세요</Text>
      </View>
      <View className="px-5 pb-3">
        <Button label="공동제작 둘러보기" onPress={() => router.replace("/coproduction")} />
      </View>
    </SafeAreaView>
  );
}
