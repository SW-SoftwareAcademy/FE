import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useCoproductionQuery, {
  toProjectId,
} from "@/features/coproduction/hooks/useCoproductionQuery";
import { getApiErrorMessage, isApiError } from "@/shared/api/apiError";
import { useCreateReport } from "@/shared/api/generated/reports/reports";
import type { SubmitProjectReportReason } from "@/shared/api/generated/model";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const REASONS: { value: SubmitProjectReportReason; label: string }[] = [
  { value: "CHARACTER_THEFT", label: "다른 사람 캐릭터 도용 의심" },
  { value: "AI_GENERATED", label: "AI 생성 이미지 의심" },
  { value: "OFF_PLATFORM_PAYMENT", label: "외부 송금 유도" },
  { value: "FALSE_INFORMATION", label: "허위 정보" },
  { value: "OTHER", label: "기타" },
];
// 서버 검증 최대 500자
const DETAIL_MAX = 500;

function Radio({ selected }: { selected: boolean }) {
  return (
    <View
      className={`h-5 w-5 items-center justify-center rounded-full border-[1.5px] ${
        selected ? "border-navy bg-navy" : "border-line bg-card"
      }`}
    >
      {selected && <View className="h-2 w-2 rounded-full bg-white" />}
    </View>
  );
}

export default function CoproductionReport() {
  const { coproductionId = "" } = useLocalSearchParams<{ coproductionId: string }>();
  const { data } = useCoproductionQuery(coproductionId);
  const [reason, setReason] = useState<SubmitProjectReportReason | null>(null);
  const [detail, setDetail] = useState("");
  const t = useT();
  const report = useCreateReport();
  const canSubmit = reason !== null && !report.isPending;

  const submit = () => {
    if (!reason) return;
    const showToast = useToastStore.getState().show;
    const trimmed = detail.trim();
    const goBack = () => {
      if (router.canGoBack()) router.back();
      else
        router.replace({
          pathname: "/coproductions/[coproductionId]",
          params: { coproductionId },
        });
    };

    report.mutate(
      {
        data: {
          targetType: "PROJECT",
          targetId: toProjectId(coproductionId),
          reason,
          detail: trimmed.length > 0 ? trimmed : undefined,
        },
      },
      {
        onSuccess: () => {
          showToast("신고를 접수했어요 · 결과는 알림으로 알려 드려요");
          goBack();
        },
        onError: (error) => {
          // 검토 중인 내 신고가 이미 있으면 다시 보낼 수 없다
          if (isApiError(error) && error.code === "REPORT409_01") {
            showToast("이미 신고한 공동제작이에요 · 결과는 알림으로 알려 드려요");
            goBack();
            return;
          }
          showToast(getApiErrorMessage(error, "신고를 접수하지 못했어요"));
        },
      },
    );
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="신고하기" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        {data ? (
          <View className="mt-2 flex-row items-center gap-3 rounded-xl bg-card px-3 py-3">
            <Image
              source={data.image}
              contentFit={data.imageFit}
              style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: colors.tint }}
            />
            <View className="flex-1">
              <Text className="font-bold text-[15px]">{data.title}</Text>
              <Text className="mt-0.5 text-[12px] text-sub">
                {t("{{name}} 작가 · 공동제작", { name: data.artistName })}
              </Text>
            </View>
          </View>
        ) : (
          <View className="mt-2">
            <Skeleton height={64} radius={12} />
          </View>
        )}
        <Text className="mt-7 font-bold text-[18px]">어떤 문제인가요?</Text>
        <View className="mt-3">
          {REASONS.map(({ value, label }) => {
            const selected = reason === value;

            return (
              <Pressable
                key={value}
                onPress={() => setReason(value)}
                className="flex-row items-center gap-3 border-b border-line py-3.5"
                accessibilityRole="radio"
                accessibilityState={{ selected }}
              >
                <Radio selected={selected} />
                <Text className={`text-[15px] ${selected ? "font-bold" : ""}`}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View className="mt-7 flex-row items-center gap-2">
          <Text className="font-bold text-[15px]">자세한 내용</Text>
          <Text className="text-[13px] text-sub">(선택)</Text>
        </View>
        <TextInput
          value={detail}
          onChangeText={setDetail}
          maxLength={DETAIL_MAX}
          multiline
          placeholder={t("어떤 점이 문제인지 알려 주세요")}
          placeholderTextColor={colors.muted}
          className="mt-3 min-h-[64px] rounded-xl border border-line bg-card px-3.5 py-3 font-regular text-[14px] text-ink"
          style={[NO_FONT_PADDING, { textAlignVertical: "top" }]}
        />
        <Text className="mt-2 text-[12px] text-sub">신고한 사람은 작가에게 공개되지 않아요</Text>
      </ScrollView>
      <View className="px-5 pb-3 pt-3">
        <Pressable
          onPress={submit}
          disabled={!canSubmit}
          className={`h-[52px] items-center justify-center rounded-[10px] ${
            canSubmit ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"
          }`}
        >
          <Text className={`font-bold text-[16px] ${canSubmit ? "text-white" : "text-sub"}`}>
            신고하기
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
