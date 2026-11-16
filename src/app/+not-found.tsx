import { Link, Stack } from "expo-router";
import { Text, View } from "react-native";

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: "Not Found" }} />
      <View className="flex-1 items-center justify-center gap-4 bg-white">
        <Text className="text-base text-ink">페이지를 찾을 수 없어요</Text>
        <Link href="/" className="text-navy">
          홈으로
        </Link>
      </View>
    </>
  );
}
