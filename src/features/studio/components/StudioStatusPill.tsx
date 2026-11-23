import { View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface StudioStatusPillProps {
  label: string;
  bg: string;
  color: string;
}

export default function StudioStatusPill({ label, bg, color }: StudioStatusPillProps) {
  return (
    <View className="self-start rounded-md px-2 py-0.5" style={{ backgroundColor: bg }}>
      <Text className="font-medium text-[11px] leading-[17px]" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}
