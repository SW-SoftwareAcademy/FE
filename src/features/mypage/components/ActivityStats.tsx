import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface Stat {
  label: string;
  value: number;
  onPress: () => void;
}

export default function ActivityStats({ stats }: { stats: Stat[] }) {
  return (
    <View className="flex-row items-center">
      {stats.map((stat, index) => (
        <View key={stat.label} className="flex-1 flex-row items-center">
          {index > 0 && <View className="h-9 w-px bg-line" />}
          <Pressable onPress={stat.onPress} className="flex-1 items-center py-3">
            <Text className="font-bold text-[18px]">{stat.value}</Text>
            <Text className="mt-1.5 font-medium text-[12px] text-sub">{stat.label}</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
