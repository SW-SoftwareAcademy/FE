import { ScrollView, View } from "react-native";
import CoproductionCard from "@/features/coproduction/components/CoproductionCard";
import type { CoproductionSummary } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";

const CARD_WIDTH = 150;

// 나루터 인기 줄: 모집 중인 배 중 목표에 많이 다가간 배를 가로로
export default function PopularShipsRow({ items }: { items: CoproductionSummary[] }) {
  if (items.length === 0) return null;

  return (
    <View className="mt-7">
      <Text className="px-5 font-bold text-[18px]">지금 많이 타는 배</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-3 px-5 pt-3.5"
      >
        {items.map((item) => (
          <View key={item.id} style={{ width: CARD_WIDTH }}>
            <CoproductionCard item={item} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
