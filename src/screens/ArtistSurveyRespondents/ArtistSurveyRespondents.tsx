import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSurveyRespondents } from "@/features/artistSurvey/hooks/useArtistSurvey";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import useCountryName from "@/shared/hooks/useCountryName";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

export default function ArtistSurveyRespondents() {
  const t = useT();
  const { surveyId } = useLocalSearchParams<{ surveyId: string }>();
  const countryNameOf = useCountryName();
  const {
    respondents,
    totalCount,
    isPending,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useSurveyRespondents(surveyId);
  const emptyText = isPending
    ? ""
    : isError
      ? getApiErrorMessage(error, "응답한 팬을 불러오지 못했어요")
      : "아직 응답한 팬이 없어요";

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title={t("응답한 팬 {{n}}명", { n: totalCount })} />
      <FlatList
        data={respondents}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        ItemSeparatorComponent={() => <View className="h-px bg-line" />}
        renderItem={({ item }) => (
          <View className="h-16 flex-row items-center gap-3">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-tint">
              <Text className="font-bold text-[14px] text-sub">{item.nickname.slice(0, 1)}</Text>
            </View>
            <View className="flex-1">
              <Text className="font-medium text-[15px]">{item.nickname}</Text>
              <Text className="text-[12px] text-sub">
                {countryNameOf(item.country)}
              </Text>
            </View>
            <Text className="font-bold text-[15px]">{t("{{n}}개", { n: item.quantity })}</Text>
          </View>
        )}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isPending || isFetchingNextPage ? (
            <ActivityIndicator className="mt-8" color={colors.sub} />
          ) : undefined
        }
        ListEmptyComponent={
          <Text className="mt-16 text-center text-[14px] text-sub">{emptyText}</Text>
        }
      />
    </SafeAreaView>
  );
}
