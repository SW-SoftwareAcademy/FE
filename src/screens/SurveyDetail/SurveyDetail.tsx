import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Info, MessageCircle, Share2 } from "lucide-react-native";
import { useState } from "react";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ChangeResponseSheet from "@/features/survey/components/ChangeResponseSheet";
import RespondSheet from "@/features/survey/components/RespondSheet";
import SurveyStatusLabel from "@/features/survey/components/SurveyStatusLabel";
import SurveyTierBar from "@/features/survey/components/SurveyTierBar";
import useSurveyQuery from "@/features/survey/hooks/useSurveyQuery";
import {
  useCancelSurveyResponse,
  useSubmitSurveyResponse,
} from "@/features/survey/hooks/useSurveyResponseMutation";
import useSurveyTotals from "@/features/survey/hooks/useSurveyTotals";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import type { Survey } from "@/features/survey/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { TranslationNote, useTranslationToggle } from "@/shared/components/ui/TranslatedText";
import { formatWon } from "@/shared/lib/currency";
import { shareMessage } from "@/shared/lib/share";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { tr, useT } from "@/shared/i18n";

const INFO_TEXT: Record<Survey["status"], (survey: Survey) => string> = {
  open: () => "응답은 결제나 탑승 약속이 아니에요\n공동제작이 열리면 응답한 분께 먼저 알려 드려요",
  opened: () => "응답한 분께 먼저 알려 드렸어요\n탑승은 모두 같은 시간에 시작해요",
  cancelled: (survey) => tr("작가의 말\n{{message}}", { message: survey.artistMessage ?? "" }),
};

// 안내 상자 글. 진행 안 함의 작가의 말은 기계 번역이면 원문 보기를 붙인다
function InfoText({ survey }: { survey: Survey }) {
  const message = useTranslationToggle(survey.artistMessage ?? "", survey.artistMessageOriginal);
  const isCancelled = survey.status === "cancelled";

  return (
    <View className="flex-1">
      <Text className="text-[13px] leading-[20px]">
        {isCancelled
          ? tr("작가의 말\n{{message}}", { message: message.value })
          : INFO_TEXT[survey.status](survey)}
      </Text>
      {isCancelled && message.canToggle && (
        <TranslationNote showingOriginal={message.showingOriginal} onToggle={message.toggle} />
      )}
    </View>
  );
}

function Summary({
  survey,
  respondentCount,
  totalQuantity,
}: {
  survey: Survey;
  respondentCount: number;
  totalQuantity: number;
}) {
  const t = useT();
  const lastTier = survey.tiers[survey.tiers.length - 1];
  const price = getCurrentPrice(survey.tiers, totalQuantity);

  if (survey.status === "open") {
    return (
      <>
        <Text className="font-bold text-[18px]">
          {t("{{people}}명이 {{n}}개를 원해요", { people: respondentCount, n: totalQuantity })}
        </Text>
        <Text className="mt-1 font-medium text-[15px] text-navy">
          {t("지금 예상 단가 {{price}}", { price: formatWon(price) })}
        </Text>
        <View className="mt-3">
          <SurveyTierBar tiers={survey.tiers} quantity={totalQuantity} />
        </View>
        <Text className="mt-3 text-[12px] leading-[18px] text-sub">
          {t("{{n}}개가 모이면 {{price}}까지 내려가요\n확정 단가는 공동제작이 열릴 때 정해져요", {
            n: lastTier.minQuantity,
            price: formatWon(lastTier.price),
          })}
        </Text>
      </>
    );
  }

  if (survey.status === "opened") {
    return (
      <>
        <Text className="font-bold text-[18px]">
          {t("{{people}}명이 {{n}}개를 원했어요", { people: respondentCount, n: totalQuantity })}
        </Text>
        <Text className="mt-1 font-medium text-[15px] text-navy">
          {t("목표 {{goal}}개 · 단가 {{price}}로 열렸어요", {
            goal: survey.openedGoal,
            price: formatWon(price),
          })}
        </Text>
        <View className="mt-3">
          <SurveyTierBar tiers={survey.tiers} quantity={totalQuantity} />
        </View>
        <Text className="mt-3 text-[12px] leading-[18px] text-sub">
          {t("{{n}}개가 모이면 {{price}}까지 내려가요", {
            n: lastTier.minQuantity,
            price: formatWon(lastTier.price),
          })}
        </Text>
      </>
    );
  }

  return (
    <>
      <Text className="font-bold text-[18px]">
        {t("{{people}}명이 {{n}}개를 원했어요", { people: respondentCount, n: totalQuantity })}
      </Text>
      <Text className="mt-1 text-[15px] text-sub">
        {t("첫 구간 {{n}}개에 못 미쳤어요", { n: survey.tiers[0].minQuantity })}
      </Text>
      <View className="mt-3">
        <SurveyTierBar tiers={survey.tiers} quantity={totalQuantity} muted />
      </View>
    </>
  );
}

function SurveyBody({ survey }: { survey: Survey }) {
  const { myQuantity, countedMine, respondentCount, totalQuantity } = useSurveyTotals(survey);
  const [respondOpen, setRespondOpen] = useState(false);
  const [changeOpen, setChangeOpen] = useState(false);
  const submit = useSubmitSurveyResponse(survey.id);
  const cancel = useCancelSurveyResponse(survey.id);
  const showToast = useToastStore((state) => state.show);
  const t = useT();

  const bottomAction = (() => {
    if (survey.status === "opened" && survey.openedProjectId) {
      const coproductionId = survey.openedProjectId;

      return {
        label: "공동제작 보러 가기",
        filled: true,
        onPress: () =>
          router.push({ pathname: "/coproductions/[coproductionId]", params: { coproductionId } }),
      };
    }
    if (survey.status !== "open") {
      return {
        label: t("{{name}} 작가 다른 소식 보기", { name: survey.artistName }),
        filled: false,
        onPress: () =>
          router.push({ pathname: "/artists/[artistId]", params: { artistId: survey.artistId } }),
      };
    }
    if (survey.closed) {
      return { label: "응답이 마감됐어요", filled: false, onPress: undefined };
    }
    if (myQuantity > 0)
      return { label: "응답 완료", filled: false, onPress: () => setChangeOpen(true) };

    return {
      label: "응답하기",
      filled: true,
      onPress: () => {
        if (requireLogin("로그인하고 수요조사에 응답해요")) setRespondOpen(true);
      },
    };
  })();

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="h-[300px] bg-tint">
          <Image
            source={survey.image}
            style={{ width: "100%", height: "100%" }}
            contentFit="contain"
          />
        </View>
        <View className="px-5 pt-5">
          <SurveyStatusLabel survey={survey} emphasizeDeadline />
          <Text className="mt-2.5 font-bold text-[22px]">{survey.title}</Text>
          <Text className="mt-0.5 text-[14px] text-sub">
            {t("{{name}} 작가", { name: survey.artistName })}
          </Text>
          <View className="mt-4 flex-row gap-2.5 rounded-xl bg-tint px-4 py-3">
            <Info size={18} color={colors.sub} style={{ marginTop: 1 }} />
            <InfoText survey={survey} />
          </View>
          <View className="mt-8">
            <Summary
              survey={survey}
              respondentCount={respondentCount}
              totalQuantity={totalQuantity}
            />
          </View>
          {survey.status !== "cancelled" && (
            <>
              <Text className="mt-9 font-bold text-[15px]">나라별 응답</Text>
              <View className="mt-2 gap-2">
                {survey.countryResponses.map((country) => (
                  <View key={country.label} className="flex-row justify-between">
                    <Text className={`text-[14px] ${country.isMine ? "font-medium" : ""}`}>
                      {country.isMine
                        ? t("{{country}} · 현재 내 위치", { country: t(country.label) })
                        : country.label}
                    </Text>
                    <Text className="text-[14px]">
                      {t("{{n}}개", { n: country.quantity + (country.isMine ? countedMine : 0) })}
                    </Text>
                  </View>
                ))}
              </View>
              {survey.specs.length > 0 && (
                <>
                  <Text className="mt-6 font-bold text-[15px]">예상 사양</Text>
                  <View className="mt-2 gap-2">
                    {survey.specs.map((spec) => (
                      <View key={spec.label} className="flex-row">
                        <Text className="w-[130px] text-[14px] text-sub">{spec.label}</Text>
                        <Text className="flex-1 text-[14px] leading-[21px]">{spec.value}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </>
          )}
          {survey.proposerName && (
            <View className="mt-9 flex-row items-center gap-1.5">
              <MessageCircle size={16} color={colors.sub} />
              <Text className="text-[13px] text-sub">
                {t("{{name}}님의 제안에서 시작됐어요", { name: survey.proposerName })}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      <View
        className="bg-paper px-5 pb-3 pt-3"
        style={{
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: -2 },
          elevation: 6,
        }}
      >
        <Pressable
          onPress={bottomAction.onPress}
          disabled={!bottomAction.onPress}
          className={`h-[52px] items-center justify-center rounded-xl ${
            bottomAction.filled ? "bg-navy active:bg-navy-pressed" : "border border-navy bg-card"
          }`}
        >
          <Text
            className={`font-bold text-[16px] ${bottomAction.filled ? "text-white" : "text-navy"}`}
          >
            {bottomAction.label}
          </Text>
        </Pressable>
      </View>
      <RespondSheet
        key={respondOpen ? "respond-open" : "respond-closed"}
        visible={respondOpen}
        survey={survey}
        submitting={submit.isPending}
        onClose={() => setRespondOpen(false)}
        onSubmit={(quantity) =>
          submit.mutate(quantity, {
            onSuccess: () => {
              setRespondOpen(false);
              showToast("응답했어요\n공동제작이 열리면 먼저 알려 드릴게요");
            },
          })
        }
      />
      <ChangeResponseSheet
        key={changeOpen ? "change-open" : "change-closed"}
        visible={changeOpen}
        survey={survey}
        currentQuantity={myQuantity}
        submitting={submit.isPending || cancel.isPending}
        onClose={() => setChangeOpen(false)}
        onChange={(quantity) =>
          submit.mutate(quantity, {
            onSuccess: () => {
              setChangeOpen(false);
              showToast(t("응답을 {{n}}개로 바꿨어요", { n: quantity }));
            },
          })
        }
        onCancelResponse={() =>
          cancel.mutate(undefined, {
            onSuccess: () => {
              setChangeOpen(false);
              showToast("응답을 취소했어요");
            },
          })
        }
      />
    </View>
  );
}

function SurveySkeleton() {
  return (
    <View>
      <Skeleton height={300} radius={0} />
      <View className="gap-3 px-5 pt-5">
        <Skeleton width={120} height={12} />
        <Skeleton width={180} height={20} />
        <Skeleton height={64} radius={12} />
      </View>
    </View>
  );
}

export default function SurveyDetail() {
  const { surveyId = "" } = useLocalSearchParams<{ surveyId: string }>();
  const { data: survey, error, isLoading } = useSurveyQuery(surveyId);
  const t = useT();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title=""
        right={
          <Pressable
            onPress={() =>
              survey && shareMessage(t("JOGAKBO 수요조사 · {{title}}", { title: survey.title }))
            }
            hitSlop={8}
            accessibilityLabel={t("공유")}
          >
            <Share2 size={22} color={colors.ink} />
          </Pressable>
        }
      />
      {isLoading ? (
        <SurveySkeleton />
      ) : survey ? (
        <SurveyBody survey={survey} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">
            {error
              ? getApiErrorMessage(error, "수요조사를 불러오지 못했어요")
              : "수요조사를 찾을 수 없어요"}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
