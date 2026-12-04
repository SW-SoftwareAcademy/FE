import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Clock, RefreshCw } from "lucide-react-native";
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  DEFAULT_POLL_SECONDS,
  useGuideAnalysis,
  useRunGuide,
} from "@/features/guide/hooks/useGuideApi";
import { guideFailureCopy } from "@/features/guide/lib/guideServer";
import type { GuideAnalysis } from "@/features/guide/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import CenterButton from "@/shared/components/ui/CenterButton";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

// 분석 중 가운데의 생각하는 까치 (투명 배경 움직이는 WebP, 원본 320x400)
const MAGPIE = require("@/assets/images/artist/guide/magpie-thinking.webp");
const MAGPIE_SIZE = { width: 160, height: 200 };

const editPlan = (planId: string) =>
  router.replace({ pathname: "/artist/plan/new", params: { planId } });

// 분석 실패 (K4a): 입력 거절은 고치기 · 목록, 시스템 실패는 고치기 · 다시 시도
function FailedView({ analysis }: { analysis: GuideAnalysis }) {
  const run = useRunGuide();
  const copy = guideFailureCopy(analysis.failure);

  const retry = async () => {
    try {
      await run.mutateAsync({ id: analysis.id, version: analysis.version });
    } catch (error) {
      useToastStore.getState().show(getApiErrorMessage(error, "분석을 다시 시작하지 못했어요"));
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="조각비책" />
      <View className="flex-1 items-center justify-center px-8">
        <RefreshCw size={28} color={colors.sub} />
        <Text className="mt-4 text-center font-medium text-[17px]">{copy.title}</Text>
        <Text className="mt-1.5 text-center text-[14px] leading-[21px] text-sub">{copy.body}</Text>
        {copy.openShip && (
          <CenterButton
            label="공동제작 열기"
            className="mt-5"
            onPress={() => router.push("/artist/ship/new")}
          />
        )}
      </View>
      <View className="flex-row gap-2.5 px-5 pb-3">
        <Button
          label="입력 고치기"
          variant="outline"
          className={copy.retry ? "w-[120px]" : "flex-1"}
          onPress={() => editPlan(analysis.id)}
        />
        <Button
          label={copy.retry ? (run.isPending ? "다시 요청 중…" : "다시 시도") : "내 기획 목록"}
          className="flex-1"
          disabled={run.isPending}
          onPress={copy.retry ? retry : () => router.replace("/artist/guide")}
        />
      </View>
    </SafeAreaView>
  );
}

// 분석 중 (K4): 진행률 숫자 없이 안내만. 화면을 닫아도 목록에서 이어 볼 수 있다
function WaitingView({ analysis }: { analysis?: GuideAnalysis }) {
  const t = useT();
  const countries = analysis?.draft.countries.map((code) => t(COUNTRY_LABEL[code])).join("·") ?? "";

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="조각비책" />
      <View className="flex-1 items-center justify-center px-5">
        <Image source={MAGPIE} style={MAGPIE_SIZE} contentFit="contain" autoplay />
        <Text className="mt-6 font-medium text-[18px]">비책을 준비하고 있어요</Text>
        <Text className="mt-1.5 text-center text-[14px] leading-[21px] text-sub">
          {countries
            ? t("입력 자료를 확인하고\n{{countries}} 비책을 쓰는 중이에요", { countries })
            : t("입력 자료를 확인하고\n비책을 쓰는 중이에요")}
        </Text>
      </View>
      <View className="flex-row items-center justify-center gap-1.5 px-5 pb-6">
        <Clock size={16} color={colors.sub} />
        <Text className="text-center text-[13px] text-sub">
          조금 걸릴 수 있어요 · 닫아도 조각비책 목록에서 이어 볼 수 있어요
        </Text>
      </View>
    </SafeAreaView>
  );
}

export default function ArtistGuideAnalyzing() {
  const { planId, poll } = useLocalSearchParams<{ planId: string; poll?: string }>();
  const pollSeconds = Number(poll) > 0 ? Number(poll) : DEFAULT_POLL_SECONDS;
  const { data: analysis, isError, error, refetch } = useGuideAnalysis(planId, pollSeconds);

  // 끝나면 결과로, 아직 시작 전(작성 중)이면 입력으로 돌려보낸다
  useEffect(() => {
    if (analysis?.status === "done") router.replace(`/artist/plan/${analysis.id}`);
    if (analysis?.status === "draft") editPlan(analysis.id);
  }, [analysis?.status, analysis?.id]);

  if (isError && !analysis) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="조각비책" />
        <QueryErrorView error={error} onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }
  if (analysis?.status === "failed") return <FailedView analysis={analysis} />;
  return <WaitingView analysis={analysis} />;
}
