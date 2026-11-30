import { Globe, Info } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ArtistRankRow from "@/features/ranking/components/ArtistRankRow";
import CoproductionRankRow from "@/features/ranking/components/CoproductionRankRow";
import RankingCountrySheet from "@/features/ranking/components/RankingCountrySheet";
import RankingInfoSheet from "@/features/ranking/components/RankingInfoSheet";
import RankRowSkeleton from "@/features/ranking/components/RankRowSkeleton";
import { ARTIST_RANKING_LABEL, COPRODUCTION_PERIOD_LABEL } from "@/features/ranking/constants";
import useArtistRankingQuery from "@/features/ranking/hooks/useArtistRankingQuery";
import useCoproductionRankingQuery from "@/features/ranking/hooks/useCoproductionRankingQuery";
import type { ArtistRankingType, CoproductionRankingPeriod } from "@/features/ranking/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";

type RankingTab = "artists" | "coproductions";

const RANKING_TABS: { key: RankingTab; label: string }[] = [
  { key: "artists", label: "작가 순위" },
  { key: "coproductions", label: "인기 공동제작" },
];

function SegmentedTabs({
  value,
  onChange,
}: {
  value: RankingTab;
  onChange: (tab: RankingTab) => void;
}) {
  return (
    <View className="mx-5 mt-4 flex-row rounded-xl bg-tint p-1">
      {RANKING_TABS.map((tab) => {
        const selected = tab.key === value;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            className={`h-[34px] flex-1 items-center justify-center rounded-lg ${selected ? "bg-card" : ""}`}
          >
            <Text className={`text-[15px] ${selected ? "font-bold" : "font-medium text-sub"}`}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function DataNotice({ country }: { country: CountryCode }) {
  const t = useT();
  return (
    <View className="mx-5 mt-4 flex-row gap-2 rounded-xl bg-tint px-3.5 py-3">
      <Info size={14} color={colors.ink} style={{ marginTop: 2 }} />
      <Text className="flex-1 text-[12px] leading-[18px]">
        {t(
          "{{country}} 랭킹은 아직 데이터를 모으는 중이에요. 지금은 전체 국가 기준으로 보여 드리고, 충분히 모이면 자동으로 바뀌어요.",
          { country: t(COUNTRY_LABEL[country]) },
        )}
      </Text>
    </View>
  );
}

function ListMessage({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <View className="items-center px-5 pt-14">
      <Text className="text-center text-[14px] text-sub">{text}</Text>
      {onRetry && (
        <Pressable onPress={onRetry} className="mt-3" hitSlop={8}>
          <Text className="font-medium text-[13px] text-navy underline">다시 시도</Text>
        </Pressable>
      )}
    </View>
  );
}

export default function ArtistRanking() {
  const [tab, setTab] = useState<RankingTab>("artists");
  const myCountry = useMyCountry();
  const [country, setCountry] = useState<CountryCode>(myCountry);
  const [rankingType, setRankingType] = useState<ArtistRankingType>("followerGrowth");
  const [period, setPeriod] = useState<CoproductionRankingPeriod>("realtime");
  const [countryOpen, setCountryOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const artistRanking = useArtistRankingQuery(rankingType, country);
  const coproductionRanking = useCoproductionRankingQuery(period, country);
  const active = tab === "artists" ? artistRanking : coproductionRanking;
  const current = active.data;
  const appliedCountry = current?.appliedCountry ?? country;
  const lacksData = current?.fallbackToAll ?? false;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader
        title="작가 랭킹"
        right={
          <Pressable
            onPress={() => setCountryOpen(true)}
            className="flex-row items-center gap-1"
            hitSlop={8}
          >
            <Globe size={18} color={colors.ink} />
            <Text className="font-medium text-[14px]" numberOfLines={1}>
              {COUNTRY_LABEL[appliedCountry]}
            </Text>
          </Pressable>
        }
      />
      <SegmentedTabs value={tab} onChange={setTab} />
      <View className="mt-4 flex-row gap-2 px-5">
        {tab === "artists"
          ? (Object.keys(ARTIST_RANKING_LABEL) as ArtistRankingType[]).map((type) => (
              <Chip
                key={type}
                label={ARTIST_RANKING_LABEL[type]}
                selected={type === rankingType}
                onPress={() => setRankingType(type)}
              />
            ))
          : (Object.keys(COPRODUCTION_PERIOD_LABEL) as CoproductionRankingPeriod[]).map((key) => (
              <Chip
                key={key}
                label={COPRODUCTION_PERIOD_LABEL[key]}
                selected={key === period}
                onPress={() => setPeriod(key)}
              />
            ))}
      </View>
      {lacksData && <DataNotice country={country} />}
      {tab === "artists" && artistRanking.data && !lacksData && (
        <Pressable
          onPress={() => setInfoOpen(true)}
          className="mt-3 flex-row items-center gap-1 px-5"
          hitSlop={6}
        >
          <Text className="text-[12px] text-sub">{artistRanking.data.periodLabel}</Text>
          <Info size={12} color={colors.sub} />
        </Pressable>
      )}
      <ScrollView
        className="mt-3"
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {active.isError && !current ? (
          <ListMessage
            text={getApiErrorMessage(active.error, "랭킹을 불러오지 못했어요")}
            onRetry={() => active.refetch()}
          />
        ) : current?.entries.length === 0 ? (
          <ListMessage text="아직 집계된 순위가 없어요" />
        ) : tab === "artists" ? (
          artistRanking.data ? (
            artistRanking.data.entries.map((entry) => (
              <ArtistRankRow key={entry.artist.id} entry={entry} />
            ))
          ) : (
            [0, 1, 2, 3, 4, 5].map((key) => <RankRowSkeleton key={key} />)
          )
        ) : coproductionRanking.data ? (
          coproductionRanking.data.entries.map((entry) => (
            <CoproductionRankRow key={entry.id} entry={entry} />
          ))
        ) : (
          [0, 1, 2, 3, 4, 5].map((key) => <RankRowSkeleton key={key} />)
        )}
      </ScrollView>
      <RankingCountrySheet
        visible={countryOpen}
        value={country}
        onClose={() => setCountryOpen(false)}
        onSelect={setCountry}
      />
      <RankingInfoSheet visible={infoOpen} onClose={() => setInfoOpen(false)} />
    </SafeAreaView>
  );
}
