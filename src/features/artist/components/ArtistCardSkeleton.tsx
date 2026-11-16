import { View } from "react-native";
import Skeleton from "@/shared/components/ui/Skeleton";

export default function ArtistCardSkeleton() {
  return (
    <View className="rounded-2xl border border-line bg-card p-4">
      <View className="flex-row items-center gap-3">
        <Skeleton width={48} height={48} radius={24} />
        <View className="flex-1 gap-1.5">
          <View className="flex-row gap-1.5">
            <Skeleton width={28} height={10} />
            <Skeleton width={44} height={10} />
          </View>
          <Skeleton width="90%" height={10} />
          <Skeleton width="70%" height={10} />
        </View>
        <Skeleton width={64} height={32} radius={16} />
      </View>
      <View className="mt-3 flex-row gap-[9px]">
        {[0, 1, 2].map((key) => (
          <View key={key} className="flex-1">
            <Skeleton height={100} radius={8} />
          </View>
        ))}
      </View>
    </View>
  );
}
