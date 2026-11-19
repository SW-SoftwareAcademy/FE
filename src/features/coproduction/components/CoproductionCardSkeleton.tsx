import { View } from "react-native";
import Skeleton from "@/shared/components/ui/Skeleton";

function CardSkeleton() {
  return (
    <View className="flex-1">
      <View className="aspect-square">
        <Skeleton height={169} radius={12} style={{ height: "100%" }} />
      </View>
      <View className="mt-3.5 gap-2.5">
        <Skeleton width={21} height={9} radius={4} />
        <Skeleton width="66%" height={10} radius={4} />
        <Skeleton width={54} height={10} radius={4} />
      </View>
      <View className="mt-4 flex-row justify-between">
        <Skeleton width={46} height={9} radius={4} />
        <Skeleton width={19} height={9} radius={4} />
      </View>
    </View>
  );
}

export default function CoproductionGridSkeleton() {
  return (
    <View className="gap-7 px-5">
      {[0, 1].map((row) => (
        <View key={row} className="flex-row gap-3">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ))}
    </View>
  );
}
