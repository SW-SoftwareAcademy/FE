import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CoproductionGridSkeleton from "@/features/coproduction/components/CoproductionCardSkeleton";
import NaruterBanner from "@/features/coproduction/components/NaruterBanner";
import NaruterGrid from "@/features/coproduction/components/NaruterGrid";
import PopularShipsRow from "@/features/coproduction/components/PopularShipsRow";
import useNaruterSectionsQuery from "@/features/coproduction/hooks/useNaruterSectionsQuery";
import useShipListQuery from "@/features/coproduction/hooks/useShipListQuery";
import { KEYWORD_MAX_LENGTH, toSearchKeyword } from "@/features/coproduction/lib/naruterSections";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import MainHeader from "@/shared/components/layout/MainHeader";
import EmptyState from "@/shared/components/ui/EmptyState";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import SearchInput from "@/shared/components/ui/SearchInput";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import useDebouncedValue from "@/shared/hooks/useDebouncedValue";

const emptyMagpieBoat = require("@/assets/images/made/list/empty-magpie-boat.webp");

// 나루터: 검색창 → (검색어 없으면) 최근 올린 배 배너 · 인기 있는 배 / (검색어 있으면) 찾은 배 두 칸 목록.
// 상태별로 보려면 '인기 있는 배 → 전체보기'
export default function CoproductionList() {
  const [keyword, setKeyword] = useState("");
  const searching = keyword.trim().length > 0;
  // 검색어는 잠깐 멈췄을 때만 서버(제목 · 작가명)로 보낸다
  const serverKeyword = useDebouncedValue(toSearchKeyword(keyword));
  const unreadCount = useUnreadNotificationCount();
  const { banners, popular } = useNaruterSectionsQuery(!searching);
  const {
    data: results = [],
    error,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useShipListQuery("ALL", {
    enabled: searching && serverKeyword !== undefined,
    keyword: serverKeyword,
  });
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader
        notificationCount={unreadCount}
        onPressLogo={() => router.navigate("/")}
        onPressCountry={() => router.navigate("/mypage")}
      />
      <View className="px-5 pt-2">
        <SearchInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="굿즈 이름이나 작가로 찾기"
          active={searching}
          maxLength={KEYWORD_MAX_LENGTH}
        />
      </View>
      <View className="flex-1">
        {!searching ? (
          <ScrollView
            contentContainerStyle={{ paddingTop: 16, paddingBottom: TAB_BAR_HEIGHT + 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <NaruterBanner items={banners} />
            <PopularShipsRow items={popular} onSeeAll={() => router.push("/coproductions/all")} />
          </ScrollView>
        ) : isError ? (
          <QueryErrorView
            error={error}
            fallback="목록을 불러오지 못했어요"
            onRetry={() => refetch()}
          />
        ) : isPending ? (
          <View className="pt-4">
            <CoproductionGridSkeleton />
          </View>
        ) : results.length === 0 && !hasNextPage ? (
          <View className="flex-1 justify-center" style={{ paddingBottom: TAB_BAR_HEIGHT }}>
            <EmptyState
              image={emptyMagpieBoat}
              imageWidth={296}
              imageHeight={178}
              title="찾는 배가 없어요"
              description="다른 이름으로 찾아보세요"
            />
          </View>
        ) : (
          <View className="flex-1 pt-4">
            <NaruterGrid
              items={results}
              bottomInset={TAB_BAR_HEIGHT}
              onEndReached={() => {
                if (hasNextPage && !isFetchingNextPage) fetchNextPage();
              }}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
