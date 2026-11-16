import { View } from "react-native";
import Skeleton from "@/shared/components/ui/Skeleton";

export default function NewsFeedSkeleton() {
  return (
    <View className="pt-6">
      <View className="flex-row justify-between px-5">
        {[0, 1, 2, 3, 4, 5].map((key) => (
          <View key={key} className="items-center gap-2">
            <Skeleton width={52} height={52} radius={26} />
            <Skeleton width={20} height={8} />
          </View>
        ))}
      </View>
      <View className="mt-8 flex-row justify-between px-5">
        <Skeleton width={118} height={12} />
        <Skeleton width={72} height={10} />
      </View>
      {[0, 1, 2].map((key) => (
        <View key={key} className="mt-5 flex-row items-center gap-3.5 px-5">
          <Skeleton width={64} height={64} radius={10} />
          <View className="flex-1 gap-2">
            <Skeleton width="45%" height={10} />
            <Skeleton width="60%" height={10} />
            <Skeleton width="85%" height={10} />
          </View>
        </View>
      ))}
      <View className="mt-10 flex-row justify-between px-5">
        <Skeleton width={68} height={12} />
        <Skeleton width={78} height={10} />
      </View>
      <View className="mt-5 flex-row items-center gap-3 px-5">
        <Skeleton width={32} height={32} radius={16} />
        <View className="gap-1.5">
          <Skeleton width={26} height={10} />
          <Skeleton width={42} height={8} />
        </View>
      </View>
    </View>
  );
}
