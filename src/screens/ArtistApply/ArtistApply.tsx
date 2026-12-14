import { Redirect, router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  canLeavePortfolio,
  hasPortfolioSource,
  StepBasic,
  StepPortfolio,
  StepTerms,
  StepType,
} from "@/features/artistApply/components/ApplySteps";
import useArtistTerms from "@/features/artistApply/hooks/useArtistTerms";
import useSubmitArtistApply from "@/features/artistApply/hooks/useSubmitArtistApply";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import {
  type ArtistApplyForm,
  useArtistApplyStore,
} from "@/features/artistApply/store/artistApplyStore";
import { getApiErrorMessage } from "@/shared/api/apiError";
import StepHeader from "@/shared/components/layout/StepHeader";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const TOTAL_STEPS = 4;

type Portfolio = Omit<ArtistApplyForm, "artistName">;

// 로그인·가입 직후 바로 열리면 돌아갈 화면이 없어 팬 홈으로 보낸다
const leave = () => (router.canGoBack() ? router.back() : router.replace("/"));

function ApplyDone() {
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 items-center justify-center px-5">
        <Text className="text-center font-bold text-[20px]">
          신청했어요 · 작가 승인 심사 중이에요
        </Text>
        <Text className="mt-3 text-center text-[14px] leading-[22px] text-sub">
          보내주신 SNS·포트폴리오를 확인하고 있어요{"\n"}결과는 1~3일 안에 알림으로 알려드려요
        </Text>
      </View>
      <View className="px-5 pb-3">
        <View className="rounded-xl bg-card px-4 py-3">
          <Text className="text-center text-[13px] text-sub">
            승인 전에는 지금처럼 팬 화면을 이용할 수 있어요
          </Text>
        </View>
        <Button label="확인" className="mt-3" onPress={leave} />
      </View>
    </SafeAreaView>
  );
}

export default function ArtistApply() {
  const revoked = useMyProfileQuery().data?.artistApply.revoked;
  const previous = useArtistApplyStore((state) => state.form);
  const submitApply = useSubmitArtistApply();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [type, setType] = useState<"fan" | "artist">("artist");
  const [name, setName] = useState(previous?.artistName ?? "");
  const [checkedName, setCheckedName] = useState<string>();
  const [portfolio, setPortfolio] = useState<Portfolio>({
    sns: previous?.sns ?? "",
    portfolioUrl: previous?.portfolioUrl ?? "",
    files: previous?.files ?? [],
  });
  const [agreed, setAgreed] = useState<string[]>([]);
  const [portfolioErrors, setPortfolioErrors] = useState(false);
  const artistTerms = useArtistTerms();

  if (done) return <ApplyDone />;
  // 승인 취소(REVOKED) 계정은 다시 신청할 수 없다 (서버 403)
  if (revoked) return <Redirect href="/artist-apply/result" />;

  const canNext = [
    type === "artist",
    checkedName !== undefined && checkedName === name.trim(),
    hasPortfolioSource(portfolio),
    artistTerms.hasRequired(agreed) && !submitApply.isPending,
  ][step - 1];

  const next = () => {
    // 포트폴리오 주소 형식이 틀리면 넘어가지 않고 칸 아래에 바로 알려 준다
    if (step === 3 && !canLeavePortfolio(portfolio)) {
      setPortfolioErrors(true);
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
      return;
    }
    submitApply.mutate(
      {
        artistName: name.trim(),
        ...portfolio,
        files: portfolio.files.filter((file) => !file.error),
      },
      {
        onSuccess: () => setDone(true),
        onError: (error) =>
          useToastStore
            .getState()
            .show(getApiErrorMessage(error, "신청하지 못했어요. 잠시 후 다시 시도해 주세요")),
      },
    );
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <StepHeader
        title="작가 신청"
        step={step}
        total={TOTAL_STEPS}
        onBack={() => (step > 1 ? setStep(step - 1) : leave())}
      />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 28, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && <StepType value={type} onChange={setType} />}
          {step === 2 && (
            <StepBasic
              name={name}
              checkedName={checkedName}
              onChangeName={(value) => {
                setName(value);
                if (value.trim() !== checkedName) setCheckedName(undefined);
              }}
              onChecked={setCheckedName}
            />
          )}
          {step === 3 && (
            <StepPortfolio value={portfolio} onChange={setPortfolio} showErrors={portfolioErrors} />
          )}
          {step === 4 && (
            <StepTerms
              terms={artistTerms.terms}
              agreed={agreed}
              onChange={setAgreed}
              loading={artistTerms.loading}
              failed={artistTerms.failed}
              onRetry={artistTerms.retry}
            />
          )}
        </ScrollView>
        <View className="px-5 pb-3">
          {step === 2 && (
            <View className="mb-3 rounded-xl bg-card px-4 py-3">
              <Text className="text-[13px] leading-[19px] text-sub">
                비밀번호는 지금 계정 그대로 써요 · 다음 단계에서 SNS나 포트폴리오를 받아요
              </Text>
            </View>
          )}
          <Pressable
            onPress={next}
            disabled={!canNext}
            className={`h-[52px] items-center justify-center rounded-xl ${
              canNext ? "bg-navy active:bg-navy-pressed" : "bg-tint"
            }`}
          >
            {submitApply.isPending ? (
              <ActivityIndicator color={colors.sub} />
            ) : (
              <Text className={`font-bold text-[16px] ${canNext ? "text-white" : "text-sub"}`}>
                {step === TOTAL_STEPS ? "신청하기" : "다음"}
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
