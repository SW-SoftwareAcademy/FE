import { router, useLocalSearchParams } from "expo-router";
import { Clock, RefreshCw } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LatticeDoor from "@/features/guide/components/LatticeDoor";
import { buildGuideResult } from "@/features/guide/lib/guideResult";
import { useGuideRecord, useGuideStore } from "@/features/guide/store/guideStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";

const ANALYZE_MS = 3000;

export default function ArtistGuideAnalyzing() {
  const { planId, fail } = useLocalSearchParams<{ planId: string; fail?: string }>();
  const record = useGuideRecord(planId);
  const complete = useGuideStore((state) => state.complete);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const shouldFail = fail === "1" && attempt === 0;

  useEffect(() => {
    if (!record || failed) return;
    const timer = setTimeout(() => {
      if (shouldFail) {
        setFailed(true);
        return;
      }
      complete(record.id, buildGuideResult(record.input));
      router.replace(`/artist/plan/${record.id}`);
    }, ANALYZE_MS);
    return () => clearTimeout(timer);
  }, [record, failed, shouldFail, complete]);

  if (failed) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="조각비책" />
        <View className="flex-1 items-center justify-center px-5">
          <RefreshCw size={28} color={colors.sub} />
          <Text className="mt-4 font-medium text-[17px]">비책을 받지 못했어요</Text>
          <Text className="mt-1.5 text-[14px] text-sub">입력한 내용은 그대로 있어요</Text>
        </View>
        <View className="flex-row gap-2.5 px-5 pb-3">
          <Button
            label="입력 고치기"
            variant="outline"
            className="w-[120px]"
            onPress={() =>
              router.replace({ pathname: "/artist/plan/new", params: { planId: planId ?? "" } })
            }
          />
          <Button
            label="다시 시도"
            className="flex-1"
            onPress={() => {
              setAttempt((prev) => prev + 1);
              setFailed(false);
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const countries = record?.input.countries.map((code) => COUNTRY_LABEL[code]).join("·") ?? "";

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center px-5">
        <LatticeDoor scale={3.33} />
        <Text className="mt-10 font-medium text-[18px]">비책을 준비하고 있어요</Text>
        <Text className="mt-1.5 text-center text-[14px] leading-[21px] text-sub">
          {`${countries} 한류 관심도와\n전통문양 자료를 살펴보는 중`}
        </Text>
      </View>
      <View className="flex-row items-center justify-center gap-1.5 pb-6">
        <Clock size={16} color={colors.sub} />
        <Text className="text-[13px] text-sub">20초 정도 걸려요 · 앱을 닫아도 결과는 저장돼요</Text>
      </View>
    </SafeAreaView>
  );
}
