import { router, useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BoatScene from "@/features/coproduction/components/BoatScene";
import Button from "@/shared/components/ui/Button";
import { fromDateKey } from "@/shared/components/ui/DatePickerSheet";
import Text from "@/shared/components/ui/Text";

export default function ArtistShipLaunched() {
  const { title, deadline, shipId } = useLocalSearchParams<{
    title?: string;
    deadline?: string;
    shipId?: string;
  }>();
  const date = deadline ? fromDateKey(deadline) : null;
  const deadlineLabel = date ? ` · ${date.getMonth() + 1}월 ${date.getDate()}일 마감` : "";

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center px-5">
        <BoatScene filledSeats={0} />
        <Text className="mt-8 font-bold text-[20px]">배를 띄웠어요</Text>
        <Text className="mt-2 text-center text-[13px] leading-[20px] text-sub">
          {title} 모집을 시작했어요{deadlineLabel}
        </Text>
      </View>
      <View className="gap-2.5 px-5 pb-3">
        <Button label="홈" onPress={() => router.dismissTo("/artist")} />
        <Button
          label="소식 업데이트하기"
          variant="outline"
          onPress={() =>
            router.replace({ pathname: "/artist/post/new", params: shipId ? { shipId } : {} })
          }
        />
      </View>
    </SafeAreaView>
  );
}
