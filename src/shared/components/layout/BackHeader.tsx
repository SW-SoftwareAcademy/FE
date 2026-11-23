import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface BackHeaderProps {
  title: string;
  right?: ReactNode;
  onBack?: () => void;
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

export default function BackHeader({ title, right, onBack = goBack }: BackHeaderProps) {
  return (
    <View className="h-14 flex-row items-center justify-between bg-paper px-4">
      <Pressable onPress={onBack} hitSlop={8} className="w-16" accessibilityLabel="뒤로 가기">
        <ChevronLeft size={26} color={colors.ink} />
      </Pressable>
      <Text className="font-bold text-[17px]">{title}</Text>
      <View className="w-16 items-end">{right}</View>
    </View>
  );
}
