import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SURVEY_COUNTRY_LABEL } from "@/features/artistSurvey/constants";
import { buildRespondents } from "@/features/artistSurvey/lib/surveyResult";
import { useArtistSurvey } from "@/features/artistSurvey/store/artistSurveyStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";

export default function ArtistSurveyRespondents() {
  const { surveyId } = useLocalSearchParams<{ surveyId: string }>();
  const survey = useArtistSurvey(surveyId);
  const respondents = useMemo(() => (survey ? buildRespondents(survey) : []), [survey]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title={`응답한 팬 ${respondents.length}명`} />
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
              <Text className="text-[12px] text-sub">{SURVEY_COUNTRY_LABEL[item.country]}</Text>
            </View>
            <Text className="font-bold text-[15px]">{item.quantity}개</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text className="mt-16 text-center text-[14px] text-sub">아직 응답한 팬이 없어요</Text>
        }
      />
    </SafeAreaView>
  );
}
