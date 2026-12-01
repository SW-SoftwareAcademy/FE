import { FlashList } from "@shopify/flash-list";
import { useLocalSearchParams } from "expo-router";
import { Funnel } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ArtistCard from "@/features/artist/components/ArtistCard";
import ArtistCardSkeleton from "@/features/artist/components/ArtistCardSkeleton";
import ArtistFilterSheet from "@/features/artist/components/ArtistFilterSheet";
import ArtistGridCard from "@/features/artist/components/ArtistGridCard";
import ArtistSortMenu from "@/features/artist/components/ArtistSortMenu";
import ViewModeToggle from "@/features/artist/components/ViewModeToggle";
import { ACTIVITY_LABEL, GENRE_LABEL, GOODS_TYPE_LABEL } from "@/features/artist/constants";
import useArtistsQuery from "@/features/artist/hooks/useArtistsQuery";
import { useArtistViewStore } from "@/features/artist/store/artistViewStore";
import {
  EMPTY_ARTIST_FILTER,
  type ArtistActivity,
  type ArtistFilter,
  type ArtistSort,
} from "@/features/artist/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import EmptyState from "@/shared/components/ui/EmptyState";
import SearchInput from "@/shared/components/ui/SearchInput";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const filterEmptyMagpie = require("@/assets/images/main/artists/filter-empty-magpie.webp");

type ActiveChip = { key: string; label: string; remove: (filter: ArtistFilter) => ArtistFilter };

const toActiveChips = (filter: ArtistFilter): ActiveChip[] => [
  ...filter.genres.map((genre) => ({
    key: `genre-${genre}`,
    label: GENRE_LABEL[genre],
    remove: (prev: ArtistFilter) => ({
      ...prev,
      genres: prev.genres.filter((item) => item !== genre),
    }),
  })),
  ...filter.activities.map((activity) => ({
    key: `activity-${activity}`,
    label: ACTIVITY_LABEL[activity],
    remove: (prev: ArtistFilter) => ({
      ...prev,
      activities: prev.activities.filter((item) => item !== activity),
    }),
  })),
  ...filter.goodsTypes.map((type) => ({
    key: `goods-${type}`,
    label: GOODS_TYPE_LABEL[type],
    remove: (prev: ArtistFilter) => ({
      ...prev,
      goodsTypes: prev.goodsTypes.filter((item) => item !== type),
    }),
  })),
];

export default function AllArtists() {
  const t = useT();
  const params = useLocalSearchParams<{ activity?: ArtistActivity }>();
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [sort, setSort] = useState<ArtistSort>("recommended");
  const [filter, setFilter] = useState<ArtistFilter>(
    params.activity
      ? { ...EMPTY_ARTIST_FILTER, activities: [params.activity] }
      : EMPTY_ARTIST_FILTER,
  );
  const [filterOpen, setFilterOpen] = useState(false);
  const { viewMode, setViewMode } = useArtistViewStore();

  const {
    data,
    error,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useArtistsQuery({ keyword: submittedKeyword, filter, sort });
  const activeChips = useMemo(() => toActiveChips(filter), [filter]);
  const isGrid = viewMode === "grid";

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title={t("모든 작가 ({{count}}명)", { count: data?.totalCount ?? 0 })} />
      <View className="flex-row gap-2 px-5 pt-3">
        <SearchInput
          className="flex-1"
          value={keyword}
          onChangeText={(value) => {
            setKeyword(value);
            if (value.length === 0) setSubmittedKeyword("");
          }}
          onSubmit={() => setSubmittedKeyword(keyword.trim())}
        />
        <Pressable
          onPress={() => setFilterOpen(true)}
          className={`h-[45px] w-[45px] items-center justify-center rounded-xl ${
            activeChips.length > 0 ? "bg-navy active:bg-navy-pressed" : "border border-line bg-card"
          }`}
          accessibilityLabel={t("필터")}
        >
          <Funnel size={20} color={activeChips.length > 0 ? colors.card : colors.ink} />
          {activeChips.length > 0 && (
            <View className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-coral" />
          )}
        </Pressable>
      </View>
      <View className="mt-4 flex-row items-center justify-between px-5">
        <ViewModeToggle value={viewMode} onChange={setViewMode} />
        <ArtistSortMenu value={sort} onChange={setSort} />
      </View>
      {activeChips.length > 0 && (
        <View className="mt-4 flex-row items-center">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 pl-5 pr-3"
          >
            {activeChips.map((chip) => (
              <Chip key={chip.key} label={chip.label} onRemove={() => setFilter(chip.remove)} />
            ))}
          </ScrollView>
          <Pressable
            onPress={() => setFilter(EMPTY_ARTIST_FILTER)}
            className="pl-1 pr-5"
            hitSlop={8}
          >
            <Text className="font-medium text-[14px] text-navy">초기화</Text>
          </Pressable>
        </View>
      )}
      <View className="mt-5 flex-1">
        {isPending ? (
          <View className="gap-6 px-5">
            <ArtistCardSkeleton />
            <ArtistCardSkeleton />
            <ArtistCardSkeleton />
          </View>
        ) : isError && !data ? (
          <View className="pt-16">
            <EmptyState
              image={filterEmptyMagpie}
              imageWidth={120}
              imageHeight={150}
              title="작가 목록을 불러오지 못했어요"
              description={getApiErrorMessage(error, "잠시 후 다시 시도해 주세요")}
              action={
                <Button
                  label="다시 시도"
                  variant="outline"
                  className="h-11 rounded-full px-8"
                  onPress={() => refetch()}
                />
              }
            />
          </View>
        ) : data && data.artists.length === 0 ? (
          <View className="pt-16">
            <EmptyState
              image={filterEmptyMagpie}
              imageWidth={120}
              imageHeight={150}
              title="조건에 맞는 작가가 없어요"
              description="조건을 하나씩 풀어 보세요"
              action={
                <Button
                  label="필터 초기화"
                  variant="outline"
                  className="h-11 rounded-full px-8"
                  onPress={() => {
                    setFilter(EMPTY_ARTIST_FILTER);
                    setKeyword("");
                    setSubmittedKeyword("");
                  }}
                />
              }
            />
          </View>
        ) : (
          <FlashList
            key={viewMode}
            data={data?.artists ?? []}
            numColumns={isGrid ? 2 : 1}
            keyExtractor={(artist) => artist.id}
            renderItem={({ item, index }) =>
              isGrid ? (
                <View className={index % 2 === 0 ? "pb-3 pl-5 pr-1.5" : "pb-3 pl-1.5 pr-5"}>
                  <ArtistGridCard artist={item} />
                </View>
              ) : (
                <View className="px-5 pb-6">
                  <ArtistCard artist={item} />
                </View>
              )
            }
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
            onEndReachedThreshold={0.5}
            contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
      <ArtistFilterSheet
        key={filterOpen ? "open" : "closed"}
        visible={filterOpen}
        value={filter}
        onClose={() => setFilterOpen(false)}
        onApply={setFilter}
      />
    </SafeAreaView>
  );
}
