import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import OpenItemKindLabel from "@/features/news/components/OpenItemKindLabel";
import type { OpenItem } from "@/features/news/types";
import { SURVEYS } from "@/features/survey/api/surveyMock";
import { useMySurveyQuantity } from "@/features/survey/store/surveyResponseStore";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const describe = (
  t: ReturnType<typeof useT>,
  item: OpenItem,
  respondentCount?: number,
  requestedQuantity?: number,
) =>
  item.kind === "survey"
    ? t("{{name}} · {{people}}명이 {{n}}개를 원해요", {
        name: item.artistName,
        people: respondentCount,
        n: requestedQuantity,
      })
    : t("{{name}} · {{current}} / {{goal}}개", {
        name: item.artistName,
        current: item.currentQuantity,
        goal: item.goalQuantity,
      });

function OpenItemAction({ item, responded }: { item: OpenItem; responded: boolean }) {
  const t = useT();
  if (item.kind === "survey" && responded) {
    return (
      <View className="flex-row items-center">
        <Text className="font-medium text-[12px] text-navy">응답 완료</Text>
        <ChevronRight size={18} color={colors.sub} />
      </View>
    );
  }

  if (item.kind === "recruiting" && item.boardingNumber) {
    return (
      <View className="flex-row items-center">
        <Text className="font-medium text-[12px] text-coral">
          {t("탑승 중 · No.{{n}}", { n: item.boardingNumber })}
        </Text>
        <ChevronRight size={18} color={colors.sub} />
      </View>
    );
  }

  return (
    <View className="h-8 items-center justify-center rounded-full border border-navy px-3">
      <Text className="font-medium text-[13px] text-navy">
        {item.kind === "survey" ? "응답하기" : "탑승하기"}
      </Text>
    </View>
  );
}

export default function OpenItemRow({ item }: { item: OpenItem }) {
  const t = useT();
  const myQuantity = useMySurveyQuantity(item.id);
  const isSurvey = item.kind === "survey";
  const survey = isSurvey ? SURVEYS.find((candidate) => candidate.id === item.id) : undefined;
  const respondentCount = survey
    ? survey.baseRespondentCount + (myQuantity > 0 ? 1 : 0)
    : item.respondentCount;
  const requestedQuantity = survey ? survey.baseQuantity + myQuantity : item.requestedQuantity;

  return (
    <Pressable
      onPress={
        isSurvey
          ? () => router.push({ pathname: "/surveys/[surveyId]", params: { surveyId: item.id } })
          : () =>
              router.push({
                pathname: "/coproductions/[coproductionId]",
                params: { coproductionId: item.id },
              })
      }
      className="h-[76px] flex-row items-center gap-3.5 px-5"
    >
      <View className="h-16 w-16 overflow-hidden rounded-[10px] bg-tint">
        <Image source={item.image} style={{ width: 64, height: 64 }} contentFit="contain" />
      </View>
      <View className="flex-1">
        <OpenItemKindLabel
          kind={item.kind}
          label={t("{{kind}} · D-{{n}}", {
            kind: t(item.kind === "survey" ? "수요조사" : "모집 중"),
            n: item.dDay,
          })}
        />
        <Text className="font-bold text-[15px]" numberOfLines={1}>
          {item.title}
        </Text>
        <Text className="text-[13px] text-sub" numberOfLines={1}>
          {describe(t, item, respondentCount, requestedQuantity)}
        </Text>
      </View>
      <OpenItemAction item={item} responded={isSurvey && (item.responded || myQuantity > 0)} />
    </Pressable>
  );
}
