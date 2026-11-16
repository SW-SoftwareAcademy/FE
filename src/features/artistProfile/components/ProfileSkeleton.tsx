import { View } from "react-native";
import Skeleton from "@/shared/components/ui/Skeleton";

export default function ProfileSkeleton() {
  return (
    <View>
      <Skeleton height={132} radius={0} />
      <View className="px-5">
        <View className="-mt-10">
          <Skeleton width={84} height={84} radius={42} />
        </View>
        <View className="mt-3 flex-row gap-2">
          <Skeleton width={36} height={16} radius={4} />
          <Skeleton width={46} height={12} radius={4} />
        </View>
        <View className="mt-3">
          <Skeleton width={160} height={8} radius={4} />
        </View>
        <View className="mt-4 flex-row gap-1.5">
          <View className="flex-1">
            <Skeleton height={44} radius={10} />
          </View>
          <View className="flex-1">
            <Skeleton height={44} radius={10} />
          </View>
        </View>
        <View className="ml-6 mt-4">
          <Skeleton width={86} height={8} radius={4} />
        </View>
      </View>
    </View>
  );
}
