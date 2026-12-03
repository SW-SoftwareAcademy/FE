import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Text from "@/shared/components/ui/Text";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center">
        <Text className="font-bold text-[17px]">{title}</Text>
        <Text className="mt-1 text-[13px] text-sub">준비 중이에요</Text>
      </View>
    </SafeAreaView>
  );
}
