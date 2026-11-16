import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onPressAction?: () => void;
}

export default function SectionHeader({ title, actionLabel, onPressAction }: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-5">
      <Text className="font-bold text-[18px]">{title}</Text>
      {actionLabel && (
        <Pressable onPress={onPressAction} hitSlop={8}>
          <Text className="text-[13px] text-muted">{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}
