import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  COUNTRY_NOTE_LABEL,
  countryNote,
  daysLeft,
  effectiveStatus,
  openableSummary,
  priceRangeLabel,
  sumResponses,
} from "@/features/artistSurvey/lib/surveyResult";
import useArtistSurvey, {
  useCancelArtistSurvey,
} from "@/features/artistSurvey/hooks/useArtistSurvey";
import SurveyTierBar from "@/features/survey/components/SurveyTierBar";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import CountryApprox from "@/shared/components/ui/CountryApprox";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import useCountryName from "@/shared/hooks/useCountryName";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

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
  const t = useT();
  const { surveyId } = useLocalSearchParams<{ surveyId: string }>();
  const { data: survey, isPending, error } = useArtistSurvey(surveyId);
  const countryNameOf = useCountryName();
  const cancelMutation = useCancelArtistSurvey();
  const showToast = useToastStore((state) => state.show);
  const [cancelOpen, setCancelOpen] = useState(false);

  if (isPending) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="수요조사" />
        <View className="px-5 pt-3">
          <Skeleton height={56} radius={10} />
          <Skeleton height={84} radius={16} style={{ marginTop: 20 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (!survey) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="수요조사" />
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-center text-[15px] text-sub">
            {getApiErrorMessage(error, "수요조사를 찾을 수 없어요")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const status = effectiveStatus(survey);
  const total = sumResponses(survey.responses);
  const summary = openableSummary(survey);
  const suggested = survey.suggestedAmount ?? summary?.amount;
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
      ? t("{{countries}}으로 열면 약 {{amount}}이 모여요", {
          countries: summary.countries,
          amount: formatWon(suggested ?? 0),
        })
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
              {t("예상 단가 {{price}} · 1인 최대 {{n}}개", {
                price: priceRangeLabel(survey),
                n: survey.maxPerPerson,
              })}
            </Text>
          </View>
        </View>

        <View className="mt-5 flex-row rounded-2xl bg-tint px-4 py-4">
          <Stat label="응답 인원" value={t("{{n}}명", { n: total.people })} />
          <Stat label="응답 수량" value={t("{{n}}개", { n: total.quantity })} />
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
        {/* 열 수 있는 나라 팬에게 보이는 통화로 */}
        {status === "closed" && summary && (
          <CountryApprox
            won={suggested ?? 0}
            countries={summary.countryCodes}
            className="mt-1 text-right"
          />
        )}
        {survey.responses.length === 0 ? (
          <Text className="mt-4 text-[14px] text-sub">아직 응답이 없어요</Text>
        ) : (
          survey.responses.map((item) => {
            const note = countryNote(item);
            return (
              <View key={item.country} className="py-3">
                <View className="flex-row items-center justify-between">
                  <Text className="font-medium text-[15px]">
                    {countryNameOf(item.country)}
                  </Text>
                  <Text className="font-medium text-[15px]">
                    {t("{{people}}명 · {{n}}개", { people: item.people, n: item.quantity })}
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
            <Text className="font-medium text-[15px]">
              {t("응답한 팬 {{n}}명 보기", { n: total.people })}
            </Text>
            <ChevronRight size={20} color={colors.ink} />
          </Pressable>
        )}
      </ScrollView>

      {status === "closed" && survey.allowedActions.length > 0 && (
        <View className="flex-row gap-2.5 px-5 pb-3 pt-2">
          {survey.allowedActions.includes("CANCEL") && (
            <Button
              label="진행하지 않기"
              variant="outline"
              className="flex-1"
              onPress={() => setCancelOpen(true)}
            />
          )}
          <Button
            label="공동제작으로 열기"
            className="flex-[1.6]"
            disabled={!survey.allowedActions.includes("OPEN_PROJECT")}
            onPress={() =>
              router.push({ pathname: "/artist/ship/new", params: { surveyId: survey.id } })
            }
          />
        </View>
      )}

      <ConfirmDialog
        visible={cancelOpen}
        title="진행하지 않을까요?"
        description={t("응답한 {{n}}명에게 알림이 가요\n결제된 금액은 없어요", { n: total.people })}
        confirmLabel={cancelMutation.isPending ? "처리 중…" : "진행 안 함"}
        onCancel={() => setCancelOpen(false)}
        onConfirm={async () => {
          if (cancelMutation.isPending) return;
          try {
            const result = await cancelMutation.mutateAsync({
              surveyId: Number(survey.id),
              data: { expectedVersion: survey.version },
            });
            setCancelOpen(false);
            showToast(
              t("응답한 {{n}}명에게 진행하지 않는다고 알렸어요", {
                n: result.notifiedCount ?? total.people,
              }),
            );
            goBack();
          } catch (cancelError) {
            setCancelOpen(false);
            showToast(getApiErrorMessage(cancelError, "처리하지 못했어요 · 다시 시도해 주세요"));
          }
        }}
      />
    </SafeAreaView>
  );
}
