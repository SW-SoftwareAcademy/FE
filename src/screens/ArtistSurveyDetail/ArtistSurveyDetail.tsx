import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SURVEY_COUNTRY_LABEL } from "@/features/artistSurvey/constants";
import {
  COUNTRY_NOTE_LABEL,
  countryNote,
  daysLeft,
  effectiveStatus,
  openableSummary,
  priceRangeLabel,
  sumResponses,
} from "@/features/artistSurvey/lib/surveyResult";
import {
  useArtistSurvey,
  useArtistSurveyStore,
} from "@/features/artistSurvey/store/artistSurveyStore";
import SurveyTierBar from "@/features/survey/components/SurveyTierBar";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View className="flex-1">
      <Text className="text-[12px] text-sub">{label}</Text>
      <Text className={`mt-1 font-bold text-[18px] ${accent ? "text-terra" : "text-ink"}`}>
        {value}
      </Text>
    </View>
  );
}

export default function ArtistSurveyDetail() {
  const { surveyId } = useLocalSearchParams<{ surveyId: string }>();
  const survey = useArtistSurvey(surveyId);
  const cancel = useArtistSurveyStore((state) => state.cancel);
  const showToast = useToastStore((state) => state.show);
  const [cancelOpen, setCancelOpen] = useState(false);

  if (!survey) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
        <BackHeader title="수요조사" />
        <View className="flex-1 items-center justify-center">
          <Text className="text-[15px] text-sub">수요조사를 찾을 수 없어요</Text>
        </View>
      </SafeAreaView>
    );
  }

  const status = effectiveStatus(survey);
  const total = sumResponses(survey.responses);
  const summary = openableSummary(survey);
  const left = daysLeft(survey.deadline);
  const title = status === "open" ? "수요조사 관리" : "수요조사 결과";
  const thirdStat =
    status === "open"
      ? { label: "마감까지", value: left === 0 ? "오늘" : `D-${left}` }
      : {
          label: "상태",
          value:
            status === "cancelled"
              ? "진행 안 함"
              : status === "converted"
                ? "공동제작으로 열림"
                : "마감",
        };
  const countryHint =
    status === "closed" && summary
      ? `${summary.countries}으로 열면 약 ${formatWon(summary.amount)}이 모여요`
      : "배를 띄울 나라를 고를 때 참고해요";

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title={title} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <View className="mt-3 flex-row items-center gap-3">
          <Image
            source={survey.image}
            contentFit="cover"
            style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: colors.tint }}
          />
          <View className="flex-1">
            <Text className="font-medium text-[12px] text-navy">수요조사</Text>
            <Text className="font-bold text-[16px]" numberOfLines={1}>
              {survey.title}
            </Text>
            <Text className="text-[13px] text-sub" numberOfLines={1}>
              예상 단가 {priceRangeLabel(survey)} · 1인 최대 {survey.maxPerPerson}개
            </Text>
          </View>
        </View>

        <View className="mt-5 flex-row rounded-2xl bg-tint px-4 py-4">
          <Stat label="응답 인원" value={`${total.people}명`} />
          <Stat label="응답 수량" value={`${total.quantity}개`} />
          <Stat label={thirdStat.label} value={thirdStat.value} accent />
        </View>

        <View className="mt-4">
          <SurveyTierBar
            tiers={survey.tiers}
            quantity={total.quantity}
            muted={status === "cancelled"}
          />
        </View>

        <View className="mt-7 flex-row items-center justify-between gap-3">
          <Text className="font-bold text-[16px]">나라별 응답</Text>
          <Text className="flex-1 text-right text-[12px] text-sub" numberOfLines={1}>
            {countryHint}
          </Text>
        </View>
        {survey.responses.length === 0 ? (
          <Text className="mt-4 text-[14px] text-sub">아직 응답이 없어요</Text>
        ) : (
          survey.responses.map((item) => {
            const note = countryNote(item);
            return (
              <View key={item.country} className="py-3">
                <View className="flex-row items-center justify-between">
                  <Text className="font-medium text-[15px]">
                    {SURVEY_COUNTRY_LABEL[item.country]}
                  </Text>
                  <Text className="font-medium text-[15px]">
                    {item.people}명 · {item.quantity}개
                  </Text>
                </View>
                {note && (
                  <Text className="mt-1 text-[12px] text-sub">{COUNTRY_NOTE_LABEL[note]}</Text>
                )}
              </View>
            );
          })
        )}

        {total.people > 0 && (
          <Pressable
            onPress={() => router.push(`/artist/survey/${survey.id}/respondents`)}
            className="mt-4 h-12 flex-row items-center justify-between"
            accessibilityRole="button"
          >
            <Text className="font-medium text-[15px]">응답한 팬 {total.people}명 보기</Text>
            <ChevronRight size={20} color={colors.ink} />
          </Pressable>
        )}
      </ScrollView>

      {status === "closed" && (
        <View className="flex-row gap-2.5 px-5 pb-3 pt-2">
          <Button
            label="진행하지 않기"
            variant="outline"
            className="flex-1"
            onPress={() => setCancelOpen(true)}
          />
          <Button
            label="공동제작으로 열기"
            className="flex-[1.6]"
            onPress={() =>
              router.push({ pathname: "/artist/ship/new", params: { surveyId: survey.id } })
            }
          />
        </View>
      )}

      <ConfirmDialog
        visible={cancelOpen}
        title="진행하지 않을까요?"
        description={`응답한 ${total.people}명에게 알림이 가요\n결제된 금액은 없어요`}
        confirmLabel="진행 안 함"
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => {
          cancel(survey.id);
          setCancelOpen(false);
          showToast(`응답한 ${total.people}명에게 진행하지 않는다고 알렸어요`);
          goBack();
        }}
      />
    </SafeAreaView>
  );
}
