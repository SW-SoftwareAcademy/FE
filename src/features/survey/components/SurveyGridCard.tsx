import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { URGENT_DAYS } from "@/features/coproduction/components/CoproductionCard";
import ImageStatusPill from "@/features/coproduction/components/ImageStatusPill";
import useSurveyTotals from "@/features/survey/hooks/useSurveyTotals";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import type { Survey } from "@/features/survey/types";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { useT } from "@/shared/i18n";

export default function SurveyGridCard({ survey }: { survey: Survey }) {
  const t = useT();
  const { respondentCount, totalQuantity } = useSurveyTotals(survey);

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/surveys/[surveyId]", params: { surveyId: survey.id } })
      }
      className="w-full"
    >
      <View className="aspect-square overflow-hidden rounded-xl bg-tint">
        <Image
          source={survey.image}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          transition={150}
        />
        <ImageStatusPill kind="survey" />
      </View>
      <Text className="mt-2.5 text-[12px] text-sub">{survey.artistName}</Text>
      <Text className="font-medium text-[14px]" numberOfLines={1}>
        {survey.title}
      </Text>
      <Text className="font-bold text-[14px]">
        {t("예상 {{amount}}", { amount: formatWon(getCurrentPrice(survey.tiers, totalQuantity)) })}
      </Text>
      <View className="mt-2 flex-row justify-between">
        <Text className="font-bold text-[13px] text-navy">
          {t("{{people}}명 · {{n}}개", { people: respondentCount, n: totalQuantity })}
        </Text>
        <Text
          className={`text-[13px] ${survey.dDay <= URGENT_DAYS ? "font-bold text-coral" : "text-sub"}`}
        >
          D-{survey.dDay}
        </Text>
      </View>
    </Pressable>
  );
}
