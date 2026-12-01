import { Pressable, ScrollView, View } from "react-native";
import CoproductionCard from "@/features/coproduction/components/CoproductionCard";
import type { CoproductionSummary } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";

const CARD_WIDTH = 150;

// 나루터 인기 줄: 모집 중인 배 중 목표에 많이 다가간 배를 가로로. 오른쪽 '전체보기'는 전체 배 목록으로
export default function PopularShipsRow({
  items,
  onSeeAll,
}: {
  items: CoproductionSummary[];
  onSeeAll: () => void;
}) {
  return (
    <View className="mt-7">
      <View className="flex-row items-end justify-between px-5">
        <Text className="font-bold text-[18px]">인기 있는 배</Text>
        <Pressable onPress={onSeeAll} hitSlop={8} accessibilityRole="button">
          <Text className="text-[13px] text-sub">전체보기</Text>
        </Pressable>
      </View>
      {items.length === 0 ? (
        <Text className="px-5 pt-4 text-[13px] text-sub">지금 모집 중인 배가 없어요</Text>
      ) : (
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
      )}
    </View>
  );
}
