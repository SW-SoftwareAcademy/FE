import { Link, Stack } from "expo-router";
import { Text, View } from "react-native";
import { useT } from "@/shared/i18n";

export default function NotFound() {
  const t = useT();
  return (
    <>
      <Stack.Screen options={{ title: "Not Found" }} />
      <View className="flex-1 items-center justify-center gap-4 bg-white">
        <Text className="text-base text-ink">{t("페이지를 찾을 수 없어요")}</Text>
        <Link href="/" className="text-navy">
          {t("홈으로")}
        </Link>
      </View>
    </>
  );
}
