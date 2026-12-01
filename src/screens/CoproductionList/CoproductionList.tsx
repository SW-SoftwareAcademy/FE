import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CoproductionCard from "@/features/coproduction/components/CoproductionCard";
import CoproductionGridSkeleton from "@/features/coproduction/components/CoproductionCardSkeleton";
import NaruterBanner from "@/features/coproduction/components/NaruterBanner";
import PopularShipsRow from "@/features/coproduction/components/PopularShipsRow";
import { EMPTY_FILTER_LABEL, FILTER_LABEL, SORT_LABEL } from "@/features/coproduction/constants";
import useNaruterListQuery from "@/features/coproduction/hooks/useNaruterListQuery";
import useNaruterSectionsQuery from "@/features/coproduction/hooks/useNaruterSectionsQuery";
import type { CoproductionFilter, CoproductionSort } from "@/features/coproduction/types";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import SurveyGridCard from "@/features/survey/components/SurveyGridCard";
import MainHeader from "@/shared/components/layout/MainHeader";
import CenterButton from "@/shared/components/ui/CenterButton";
import Chip from "@/shared/components/ui/Chip";
import EmptyState from "@/shared/components/ui/EmptyState";
import SortMenu from "@/shared/components/ui/SortMenu";
import Text from "@/shared/components/ui/Text";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useT } from "@/shared/i18n";

const emptyMagpieBoat = require("@/assets/images/made/list/empty-magpie-boat.webp");

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="items-center px-5 pt-14">
      <View className="h-[120px] w-[120px] rounded-full bg-[#E8E2D6]" />
      <Text className="mt-6 font-bold text-[17px]">목록을 불러오지 못했어요</Text>
      <Text className="mt-1.5 text-center text-[13px] text-sub">{message}</Text>
      <CenterButton label="다시 시도" className="mt-6" onPress={onRetry} />
    </View>
  );
}

export default function CoproductionList() {
  const [filter, setFilter] = useState<CoproductionFilter>("all");
  const [sort, setSort] = useState<CoproductionSort>("deadline");
  const {
    data,
    error,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useNaruterListQuery(filter);
  const unreadCount = useUnreadNotificationCount();
  const t = useT();
  // 전체 칩일 때만 맨 위 배너(최근 올린 배) · 인기 줄을 목록 위에 얹는다
  const showSections = filter === "all";
  const { banners, popular } = useNaruterSectionsQuery(showSections);
  const sortRow = (
    <View className="flex-row items-center justify-between px-5 pb-4 pt-5">
      {showSections ? <Text className="font-bold text-[18px]">전체 배</Text> : <View />}
      <SortMenu value={sort} labels={SORT_LABEL} onChange={setSort} bold />
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader
        notificationCount={unreadCount}
        onPressLogo={() => router.navigate("/")}
        onPressCountry={() => router.navigate("/mypage")}
      />
      <View className="pt-2.5">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-5"
        >
          {(Object.keys(FILTER_LABEL) as CoproductionFilter[]).map((key) => (
            <Chip
              key={key}
              label={FILTER_LABEL[key]}
              selected={key === filter}
              onPress={() => setFilter(key)}
            />
          ))}
        </ScrollView>
      </View>
      {!showSections && sortRow}
      <View className="flex-1">
        {isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "인터넷 연결을 확인하고 다시 시도해 주세요")}
            onRetry={() => refetch()}
          />
        ) : isPending ? (
          <CoproductionGridSkeleton />
        ) : data && data.length === 0 && filter !== "all" ? (
          <View className="flex-1 justify-center" style={{ paddingBottom: TAB_BAR_HEIGHT }}>
            <EmptyState
              image={emptyMagpieBoat}
              imageWidth={296}
              imageHeight={178}
              title={
                filter === "survey"
                  ? "지금 수요조사 중인 굿즈가 없어요"
                  : t(`지금 ${EMPTY_FILTER_LABEL[filter]} 배가 없어요`)
              }
              description={
                filter === "survey"
                  ? "새로 열리면 알려드릴게요"
                  : "모집 중인 배에 먼저 탑승해 보세요"
              }
              action={<CenterButton label="전체 배 보기" onPress={() => setFilter("all")} />}
            />
          </View>
        ) : (
          <FlashList
            data={data ?? []}
            numColumns={2}
            ListHeaderComponent={
              showSections ? (
                <View className="pt-4">
                  <NaruterBanner items={banners} />
                  <PopularShipsRow items={popular} />
                  {sortRow}
                </View>
              ) : null
            }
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
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
            onEndReachedThreshold={0.5}
            contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
