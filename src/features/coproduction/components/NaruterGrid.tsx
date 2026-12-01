import { FlashList } from "@shopify/flash-list";
import type { ReactElement } from "react";
import { View } from "react-native";
import CoproductionCard from "@/features/coproduction/components/CoproductionCard";
import type { NaruterItem } from "@/features/coproduction/types";
import SurveyGridCard from "@/features/survey/components/SurveyGridCard";

interface NaruterGridProps {
  items: NaruterItem[];
  header?: ReactElement | null;
  bottomInset?: number;
  onEndReached?: () => void;
}

// 나루터 두 칸 목록 (수요조사 · 공동제작 카드). 나루터 칩 목록과 '전체 배' 화면이 같이 쓴다
export default function NaruterGrid({
  items,
  header,
  bottomInset = 0,
  onEndReached,
}: NaruterGridProps) {
  return (
    <FlashList
      data={items}
      numColumns={2}
      ListHeaderComponent={header}
      keyExtractor={(item) => `${item.kind}-${item.data.id}`}
      renderItem={({ item, index }) => (
        <View className={`pb-7 ${index % 2 === 0 ? "pl-5 pr-1.5" : "pl-1.5 pr-5"}`}>
          {item.kind === "survey" ? (
            <SurveyGridCard survey={item.data} />
          ) : (
            <CoproductionCard item={item.data} />
          )}
        </View>
      )}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      contentContainerStyle={{ paddingBottom: bottomInset }}
      showsVerticalScrollIndicator={false}
    />
  );
}
