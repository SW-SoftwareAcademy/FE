import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface ModeSwitchCardProps {
  artistName: string;
  todoCount: number;
}

export default function ModeSwitchCard({ artistName, todoCount }: ModeSwitchCardProps) {
  return (
    <Pressable
      onPress={() => router.push("/artist/switching")}
      className="flex-row items-center rounded-[14px] bg-tint px-4 py-3.5"
    >
      <View className="flex-1">
        <Text className="font-bold text-[16px]">작가 모드로 전환</Text>
        <Text className="mt-0.5 text-[12px] text-sub">
          {artistName} · 할 일 {todoCount}
        </Text>
      </View>
      <ChevronRight size={18} color={colors.sub} />
    </Pressable>
  );
}
