import { Image } from "expo-image";
import { router } from "expo-router";
import { Bell, Check } from "lucide-react-native";
import { useState } from "react";
import { FlatList, ScrollView, View } from "react-native";
import ArtistCard from "@/features/artist/components/ArtistCard";
import ArtistCardSkeleton from "@/features/artist/components/ArtistCardSkeleton";
import SuggestedArtistRow from "@/features/artist/components/SuggestedArtistRow";
import UpcomingArtistCard from "@/features/artist/components/UpcomingArtistCard";
import useArtistAlertMutation from "@/features/artist/hooks/useArtistAlertMutation";
import useArtistAlertQuery from "@/features/artist/hooks/useArtistAlertQuery";
import useArtistSearchQuery from "@/features/artist/hooks/useArtistSearchQuery";
import useArtistsQuery from "@/features/artist/hooks/useArtistsQuery";
import useSuggestedArtistsQuery from "@/features/artist/hooks/useSuggestedArtistsQuery";
import useUpcomingArtistsQuery from "@/features/artist/hooks/useUpcomingArtistsQuery";
import { EMPTY_ARTIST_FILTER } from "@/features/artist/types";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import ArtistRankRow from "@/features/ranking/components/ArtistRankRow";
import RankRowSkeleton from "@/features/ranking/components/RankRowSkeleton";
import useArtistRankingQuery from "@/features/ranking/hooks/useArtistRankingQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import Button from "@/shared/components/ui/Button";
import CenterButton from "@/shared/components/ui/CenterButton";
import SearchInput from "@/shared/components/ui/SearchInput";
import SectionHeader from "@/shared/components/ui/SectionHeader";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";

const searchEmptyRabbit = require("@/assets/images/main/explore/search-empty-rabbit.webp");

function ExploreHome() {
  const myCountry = useMyCountry();
  const ranking = useArtistRankingQuery("followerGrowth", myCountry);
  const upcoming = useUpcomingArtistsQuery();
  const preview = useArtistsQuery({ filter: EMPTY_ARTIST_FILTER, sort: "recommended" }, 3);

  return (
    <>
      <View className="mt-6">
        <SectionHeader
          title="이번 주 작가 랭킹"
          actionLabel="전체 랭킹 보기"
          onPressAction={() => router.push("/artists/ranking")}
        />
        <View className="mt-3">
          {ranking.data
            ? ranking.data.entries
                .slice(0, 3)
                .map((entry) => (
                  <ArtistRankRow key={entry.artist.id} entry={entry} showBio={false} />
                ))
            : [0, 1, 2].map((key) => <RankRowSkeleton key={key} />)}
        </View>
      </View>
      <View className="mt-8">
        <SectionHeader
          title="곧 출항하는 배가 있는 작가"
          actionLabel="전체보기"
          onPressAction={() =>
            router.push({ pathname: "/artists", params: { activity: "departingSoon" } })
          }
        />
        {upcoming.data?.length === 0 ? (
          <Text className="px-5 pt-4 text-[13px] text-sub">
            곧 출항하는 배가 있는 작가가 아직 없어요
          </Text>
        ) : (
          <FlatList
            horizontal
            data={upcoming.data ?? []}
            keyExtractor={(artist) => artist.id}
            renderItem={({ item }) => <UpcomingArtistCard artist={item} />}
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-4 px-5 pt-4"
          />
        )}
      </View>
      <View className="mt-8">
        <SectionHeader
          title="모든 작가"
          actionLabel="전체보기"
          onPressAction={() => router.push("/artists")}
        />
        <View className="mt-4 gap-4 px-5">
          {preview.data
            ? preview.data.artists
                .slice(0, 3)
                .map((artist) => <ArtistCard key={artist.id} artist={artist} />)
            : [0, 1].map((key) => <ArtistCardSkeleton key={key} />)}
        </View>
      </View>
    </>
  );
}

function SearchResult({ keyword }: { keyword: string }) {
  const { data: artists, error, isPending, refetch } = useArtistSearchQuery(keyword);
  const isEmpty = artists?.length === 0;
  const { data: alertState } = useArtistAlertQuery(keyword, isEmpty);
  const suggested = useSuggestedArtistsQuery(3);
  const alert = useArtistAlertMutation(keyword);
  const showToast = useToastStore((state) => state.show);
  const t = useT();

  if (isPending) {
    return (
      <View className="mt-5 gap-4 px-5">
        <ArtistCardSkeleton />
        <ArtistCardSkeleton />
      </View>
    );
  }

  if (!artists) {
    return (
      <View className="mt-10 items-center gap-4 px-5">
        <Text className="text-center text-[14px] text-sub">
          {getApiErrorMessage(error, "검색 결과를 불러오지 못했어요")}
        </Text>
        <CenterButton label="다시 시도" onPress={() => refetch()} />
      </View>
    );
  }

  if (artists.length > 0) {
    return (
      <View className="mt-5 gap-4 px-5">
        {artists.map((artist) => (
          <ArtistCard key={artist.id} artist={artist} />
        ))}
      </View>
    );
  }

  const alertRequested = alertState?.alertRequested ?? false;

  return (
    <View>
      <View className="px-5">
        <Image
          source={searchEmptyRabbit}
          style={{ width: 120, height: 80, alignSelf: "center" }}
          contentFit="contain"
        />
        <Text className="mt-2 font-bold text-[22px]">아직 JOGAKBO에 없는 작가예요</Text>
        <Text className="mt-1 text-[13px] text-sub">
          {t("'{{keyword}}'님이 인증 작가로 들어오면 알려드릴게요", { keyword })}
        </Text>
        <Button
          label={alertRequested ? "알림 신청했어요" : "들어오면 알림 받기"}
          variant={alertRequested ? "filled" : "outline"}
          disabled={alert.isPending || !alertState}
          icon={
            alertRequested ? (
              <Check size={18} color={colors.card} />
            ) : (
              <Bell size={16} color={colors.navy} fill={colors.navy} />
            )
          }
          className="mt-4"
          onPress={() => {
            if (!requireLogin("로그인하고 작가를 기다려요")) return;
            // 신청한 상태에서 누르면 신청을 취소한다
            alert.mutate(!alertRequested, {
              onSuccess: (state) =>
                state.alertRequested
                  ? showToast("작가가 들어오면 바로 알려드릴게요", {
                      label: "알림 설정",
                      onPress: () => router.push("/mypage"),
                    })
                  : showToast("알림 신청을 취소했어요"),
              onError: (error) =>
                showToast(getApiErrorMessage(error, "알림 신청을 바꾸지 못했어요")),
            });
          }}
        />
        {/* 서버 인원을 받기 전에는 숫자를 보여 주지 않는다 */}
        {alertState && (
          <Text className="mt-3 text-[13px]">
            <Text className="font-bold text-[13px] text-coral">
              {t("{{n}}명", { n: alertState.waitingCount })}
            </Text>
            이 이 작가를 기다리는 중
          </Text>
        )}
      </View>
      <View className="mt-6 h-2 bg-line/60" />
      <Text className="mt-6 px-5 font-bold text-[16px]">이런 작가는 어때요?</Text>
      <View className="mt-3 gap-2">
        {(suggested.data ?? []).map((artist) => (
          <SuggestedArtistRow key={artist.id} artist={artist} />
        ))}
      </View>
    </View>
  );
}

export default function ArtistExplore() {
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");

  return (
    <View className="flex-1">
      <View className="bg-paper px-5 pb-1 pt-6">
        <SearchInput
          value={keyword}
          active={submittedKeyword.length > 0}
          onChangeText={(value) => {
            setKeyword(value);
            if (value.length === 0) setSubmittedKeyword("");
          }}
          onSubmit={() => setSubmittedKeyword(keyword.trim())}
        />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {submittedKeyword ? <SearchResult keyword={submittedKeyword} /> : <ExploreHome />}
      </ScrollView>
    </View>
  );
}
