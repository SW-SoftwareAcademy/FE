import { router } from "expo-router";
import { BookOpen, Plus } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { GENRE_LABEL } from "@/features/guide/constants";
import { useGuideList } from "@/features/guide/hooks/useGuideApi";
import type { GuideListEntry, GuideStatus } from "@/features/guide/types";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import StudioStatusPill from "@/features/studio/components/StudioStatusPill";
import MainHeader from "@/shared/components/layout/MainHeader";
import Chip from "@/shared/components/ui/Chip";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/theme/colors";
import { tr, useT } from "@/shared/i18n";

type Filter = "all" | GuideStatus;

const FILTERS: Filter[] = ["all", "draft", "analyzing", "done", "failed"];

const STATUS_LABEL: Record<GuideStatus, string> = {
  draft: "작성 중",
  analyzing: "분석 중",
  done: "분석 완료",
  failed: "실패",
};
const STATUS_TONE: Record<GuideStatus, { bg: string; text: string }> = {
  draft: { bg: "#F3EEDF", text: "#22201C" },
  analyzing: { bg: "#E3EDE8", text: "#4F7A5A" },
  done: { bg: "#E6E8F1", text: "#3F4A7C" },
  failed: { bg: "#FBEAE6", text: "#B75B51" },
};
const ACTION_LABEL: Record<GuideStatus, string> = {
  draft: "이어 쓰기",
  analyzing: "진행 보기",
  done: "결과 보기",
  failed: "고쳐 쓰기",
};

// 작성 중 · 실패 → 입력 이어 쓰기, 분석 중 → 상태 조회, 완료 → 결과
const openEntry = ({ id, status }: GuideListEntry) => {
  if (status === "done") router.push(`/artist/plan/${id}`);
  else if (status === "analyzing") {
    router.push({ pathname: "/artist/plan/[planId]/analyzing", params: { planId: id } });
  } else router.push({ pathname: "/artist/plan/new", params: { planId: id } });
};

// 실패 카드는 카드를 누르면 실패 안내(이유 · 공동제작 열기)를, 버튼은 입력 고치기를 연다
const openFailure = ({ id }: GuideListEntry) =>
  router.push({ pathname: "/artist/plan/[planId]/analyzing", params: { planId: id } });

const entryDetail = (entry: GuideListEntry) => {
  if (entry.status === "draft" || entry.status === "failed") {
    return tr("필수 {{total}}칸 중 {{filled}}칸 입력", {
      total: entry.totalCount,
      filled: entry.filledCount,
    });
  }
  return [
    entry.countries.map((code) => tr(COUNTRY_LABEL[code])).join(" · "),
    entry.genres.map((genre) => tr(GENRE_LABEL[genre])).join(" · "),
    entry.projectId !== undefined ? tr("공동제작 등록함") : "",
  ]
    .filter(Boolean)
    .join(" · ");
};

function GuideRow({ entry }: { entry: GuideListEntry }) {
  const t = useT();
  const goods = entry.goodsType ? GOODS_TYPE_LABEL[entry.goodsType] : "굿즈 미정";
  const tone = STATUS_TONE[entry.status];
  const failed = entry.status === "failed";

  return (
    <View className="flex-row items-center py-4">
      <Pressable
        onPress={failed ? () => openFailure(entry) : undefined}
        disabled={!failed}
        accessibilityRole={failed ? "button" : undefined}
        accessibilityLabel={failed ? `${entry.title} ${t("실패 이유 보기")}` : undefined}
        className="flex-1 flex-row items-center"
      >
        <View className="h-[72px] w-[72px] items-center justify-center rounded-[10px] bg-tint">
          <BookOpen size={26} color={colors.sub} />
        </View>
        <View className="ml-4 flex-1">
          <View className="flex-row items-center gap-1.5">
            <StudioStatusPill label={STATUS_LABEL[entry.status]} bg={tone.bg} color={tone.text} />
            <Text className="text-[13px] text-sub">{entry.updatedAt}</Text>
          </View>
          <Text className="mt-1 font-bold text-[15px]" numberOfLines={1}>
            {entry.title || "이름 없는 기획"} · {goods}
          </Text>
          <Text className="mt-0.5 font-bold text-[13px]" numberOfLines={1}>
            {entryDetail(entry)}
          </Text>
        </View>
      </Pressable>
      <Pressable
        onPress={() => openEntry(entry)}
        className="ml-3 h-[34px] items-center justify-center rounded-full bg-[#EFE9DC] px-3"
        accessibilityRole="button"
        accessibilityLabel={`${entry.title} ${t(ACTION_LABEL[entry.status])}`}
      >
        <Text className="font-medium text-[13px]">{ACTION_LABEL[entry.status]}</Text>
      </Pressable>
    </View>
  );
}

export default function ArtistGuideList() {
  const t = useT();
  const unreadCount = useUnreadNotificationCount();
  const [filter, setFilter] = useState<Filter>("all");
  const list = useGuideList(filter === "all" ? undefined : filter);
  const { counts, entries } = list;
  // 필터로 0건이어도 전체 기록이 있으면 칩은 보여 준다
  const hasAny = counts.all > 0;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader showCountry={false} notificationCount={unreadCount} />
      <View className="pt-3">
        <View className="px-5">
          <Text className="font-bold text-[22px]">조각비책</Text>
          <Text className="mt-1 text-[13px] leading-[20px] text-sub">
            {"작품과 굿즈 계획을 검토받은 기록이에요\n쓰다 만 기획은 이어서 쓸 수 있어요"}
          </Text>
        </View>
        {hasAny && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            className="mt-4 grow-0"
          >
            {FILTERS.filter((key) => key === "all" || key === filter || counts[key] > 0).map(
              (key) => (
                <Chip
                  key={key}
                  label={`${t(key === "all" ? "전체" : STATUS_LABEL[key])} ${counts[key]}`}
                  selected={filter === key}
                  onPress={() => setFilter(key)}
                />
              ),
            )}
          </ScrollView>
        )}
      </View>
      {list.isPending ? (
        <ActivityIndicator className="pt-20" color={colors.sub} />
      ) : list.isError ? (
        <QueryErrorView error={list.error} onRetry={() => list.refetch()} />
      ) : !hasAny ? (
        <View className="flex-1 items-center justify-center px-5 pb-24">
          <Text className="font-medium text-[17px]">아직 받은 비책이 없어요</Text>
          <Text className="mt-1.5 text-center text-[14px] leading-[22px] text-sub">
            {"작품과 굿즈 계획을 쓰면\n어느 나라에 어떻게 팔면 좋을지 알려 드려요"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <GuideRow entry={item} />}
          ItemSeparatorComponent={() => <View className="h-px bg-line" />}
          onEndReached={() => {
            if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          refreshing={list.isRefetching && !list.isFetchingNextPage}
          onRefresh={() => list.refetch()}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingTop: 8,
            paddingBottom: TAB_BAR_HEIGHT + 80,
          }}
        />
      )}
      <Pressable
        onPress={() => router.push("/artist/plan/new")}
        className="absolute right-5 h-[45px] flex-row items-center gap-1 rounded-full bg-navy pl-3.5 pr-4 active:bg-navy-pressed"
        style={{
          bottom: TAB_BAR_HEIGHT - 10,
          shadowColor: "#000",
          shadowOpacity: 0.25,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
        }}
        accessibilityRole="button"
      >
        <Plus size={24} color="#FFFFFF" />
        <Text className="font-bold text-[16px] text-white">새 기획</Text>
      </Pressable>
    </SafeAreaView>
  );
}
