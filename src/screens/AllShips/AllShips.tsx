import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CoproductionGridSkeleton from "@/features/coproduction/components/CoproductionCardSkeleton";
import NaruterGrid from "@/features/coproduction/components/NaruterGrid";
import { SORT_LABEL } from "@/features/coproduction/constants";
import useShipListQuery from "@/features/coproduction/hooks/useShipListQuery";
import {
  KEYWORD_MAX_LENGTH,
  sortOngoingShips,
  sortShips,
  toSearchKeyword,
} from "@/features/coproduction/lib/naruterSections";
import type { CoproductionSort } from "@/features/coproduction/types";
import type { GetProjectsStatus } from "@/shared/api/generated/model";
import BackHeader from "@/shared/components/layout/BackHeader";
import Chip from "@/shared/components/ui/Chip";
import EmptyState from "@/shared/components/ui/EmptyState";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import SearchInput from "@/shared/components/ui/SearchInput";
import SortMenu from "@/shared/components/ui/SortMenu";
import useDebouncedValue from "@/shared/hooks/useDebouncedValue";

const emptyMagpieBoat = require("@/assets/images/made/list/empty-magpie-boat.webp");

// 상태 칩 (원래 나루터 칩 그대로: 전체 · 수요조사 중 · 결제 진행 중 · 모집 마감)
const STATUS_CHIPS: { key: GetProjectsStatus; label: string }[] = [
  { key: "ALL", label: "전체" },
  { key: "SURVEY", label: "수요조사 중" },
  { key: "PAYMENT", label: "결제 진행 중" },
  { key: "CLOSED", label: "모집 마감" },
];

// 나루터 '인기 있는 배 → 전체보기': 검색 · 상태 칩 · 정렬(마감 임박순 · 인기순) · 두 칸 목록
export default function AllShips() {
  const [status, setStatus] = useState<GetProjectsStatus>("ALL");
  const [sort, setSort] = useState<CoproductionSort>("deadline");
  const [keyword, setKeyword] = useState("");
  // 검색어는 잠깐 멈췄을 때 서버(제목 · 작가명)로 보낸다
  const serverKeyword = useDebouncedValue(toSearchKeyword(keyword));
  const { data, error, isPending, isError, refetch, hasNextPage } = useShipListQuery(status, {
    loadAll: true,
    keyword: serverKeyword,
  });

  // 전체는 마감이 끝난 배를 빼고, 상태 칩은 서버가 거른 그대로 정렬만
  const ships = useMemo(() => {
    const items = data ?? [];
    return status === "ALL" ? sortOngoingShips(items, sort) : sortShips(items, sort);
  }, [data, sort, status]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="전체 배" />
      <View className="px-5 pt-1">
        <SearchInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="굿즈 이름이나 작가로 찾기"
          active={keyword.length > 0}
          maxLength={KEYWORD_MAX_LENGTH}
        />
      </View>
      <View className="pt-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-5"
        >
          {STATUS_CHIPS.map((chip) => (
            <Chip
              key={chip.key}
              label={chip.label}
              selected={chip.key === status}
              onPress={() => setStatus(chip.key)}
            />
          ))}
        </ScrollView>
      </View>
      <View className="flex-row justify-end px-5 pb-4 pt-5">
        <SortMenu value={sort} labels={SORT_LABEL} onChange={setSort} bold />
      </View>
      <View className="flex-1">
        {isError ? (
          <QueryErrorView
            error={error}
            fallback="목록을 불러오지 못했어요"
            onRetry={() => refetch()}
          />
        ) : isPending ? (
          <CoproductionGridSkeleton />
        ) : ships.length === 0 && !hasNextPage ? (
          <View className="flex-1 justify-center pb-20">
            <EmptyState
              image={emptyMagpieBoat}
              imageWidth={296}
              imageHeight={178}
              title={keyword.trim() ? "찾는 배가 없어요" : "지금 해당하는 배가 없어요"}
              description={
                keyword.trim() ? "다른 이름으로 찾아보세요" : "새 공동제작이 열리면 알려드릴게요"
              }
            />
          </View>
        ) : (
          <NaruterGrid items={ships} bottomInset={24} />
        )}
      </View>
    </SafeAreaView>
  );
}
