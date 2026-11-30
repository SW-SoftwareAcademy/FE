import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import SurveyStatusLabel from "@/features/survey/components/SurveyStatusLabel";
import SurveyTierBar from "@/features/survey/components/SurveyTierBar";
import useSurveyTotals from "@/features/survey/hooks/useSurveyTotals";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import type { Survey } from "@/features/survey/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useT } from "@/shared/i18n";

export default function SurveyCard({ survey }: { survey: Survey }) {
  const t = useT();
  const { myQuantity, respondentCount, totalQuantity } = useSurveyTotals(survey);
  const openDetail = () =>
    router.push({ pathname: "/surveys/[surveyId]", params: { surveyId: survey.id } });

  return (
    <View className="px-5 pb-10">
      <SurveyStatusLabel survey={survey} />
      <Pressable onPress={openDetail}>
        <Image
          source={survey.cardImage}
          style={{ width: "100%", height: 210, borderRadius: 12, marginTop: 12 }}
          contentFit="cover"
          transition={150}
        />
      </Pressable>
      <Text className="mt-3 font-bold text-[17px]">{survey.title}</Text>
      <Text className="mt-1 text-[14px] leading-[21px]">{survey.description}</Text>
      <View className="mt-2 flex-row items-center justify-between">
        <Text className="font-medium text-[14px]">
          {t("{{people}}명이 {{n}}개를 원해요", { people: respondentCount, n: totalQuantity })}
        </Text>
        <Text className="font-medium text-[13px] text-navy">
          {t("지금 예상 단가 {{price}}", {
            price: formatWon(getCurrentPrice(survey.tiers, totalQuantity)),
          })}
        </Text>
      </View>
      <View className="mt-2">
        <SurveyTierBar tiers={survey.tiers} quantity={totalQuantity} />
      </View>
      <Text className="mt-3 text-[12px] text-sub">응답은 결제나 탑승 약속이 아니에요</Text>
      <Pressable
        onPress={openDetail}
        className="mt-3 h-[52px] items-center justify-center rounded-xl border border-navy bg-card"
      >
        <Text className="font-bold text-[16px] text-navy">
          {myQuantity > 0 ? "응답 완료" : "응답하기"}
        </Text>
      </Pressable>
    </View>
  );
}
