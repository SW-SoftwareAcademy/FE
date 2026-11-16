import { View } from "react-native";
import Skeleton from "@/shared/components/ui/Skeleton";

export default function RankRowSkeleton() {
  return (
    <View className="flex-row items-center gap-3 px-5 py-2.5">
      <View className="w-9 items-center gap-1">
        <Skeleton width={12} height={16} radius={4} />
      </View>
      <Skeleton width={40} height={40} radius={20} />
      <View className="flex-1 gap-1.5">
        <Skeleton width={28} height={10} />
        <Skeleton width={80} height={10} />
      </View>
      <Skeleton width={60} height={30} radius={15} />
    </View>
  );
}
