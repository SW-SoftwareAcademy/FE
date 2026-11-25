import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SURVEY_COUNTRY_LABEL } from "@/features/artistSurvey/constants";
import { useSurveyRespondents } from "@/features/artistSurvey/hooks/useArtistSurvey";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export default function ArtistSurveyRespondents() {
  const { surveyId } = useLocalSearchParams<{ surveyId: string }>();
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
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title={`응답한 팬 ${totalCount}명`} />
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
                {SURVEY_COUNTRY_LABEL[item.country] ?? item.country}
              </Text>
            </View>
            <Text className="font-bold text-[15px]">{item.quantity}개</Text>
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
