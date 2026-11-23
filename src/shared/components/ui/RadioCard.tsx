import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface RadioCardProps {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}

export default function RadioCard({ title, description, selected, onPress }: RadioCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center rounded-2xl px-5 py-5 ${
        selected ? "border-2 border-navy bg-[#CBCDE0]" : "border border-line bg-card"
      }`}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View className="flex-1">
        <Text className={`font-bold text-[17px] ${selected ? "text-navy" : ""}`}>{title}</Text>
        <Text className="mt-1 text-[12px]">{description}</Text>
      </View>
      <View
        className={`h-5 w-5 items-center justify-center rounded-full ${
          selected ? "bg-navy" : "border border-sub"
        }`}
      >
        {selected && <View className="h-2 w-2 rounded-full bg-white" />}
      </View>
    </Pressable>
  );
}
