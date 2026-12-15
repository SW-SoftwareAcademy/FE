import { router, useLocalSearchParams, usePreventRemove } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  canLeavePortfolio,
  hasPortfolioSource,
  type PortfolioValue,
  StepPortfolio,
} from "@/features/artistApply/components/ApplySteps";
import { completeGoogleSignup, discardGoogleSignup } from "@/features/auth/api/googleApi";
import AgeChips from "@/features/auth/components/AgeChips";
import AuthInput from "@/features/auth/components/AuthInput";
import CheckingOverlay from "@/features/auth/components/CheckingOverlay";
import CountrySelect from "@/features/auth/components/CountrySelect";
import NicknameField from "@/features/auth/components/NicknameField";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import TermsAgreement from "@/features/auth/components/TermsAgreement";
import type { AgeGroup } from "@/features/auth/constants";
import useAndroidBack from "@/shared/hooks/useAndroidBack";
import useCompleteSignup, { SIGNUP_FINISHING } from "@/features/auth/hooks/useCompleteSignup";
import useSignupTerms from "@/features/auth/hooks/useSignupTerms";
import { normalizeName } from "@/features/auth/lib/validators";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import RadioCard from "@/shared/components/ui/RadioCard";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { MY_COUNTRY } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";

export default function GoogleSignup() {
  const t = useT();
  const { email = "", signupToken = "" } = useLocalSearchParams<{
    email?: string;
    signupToken?: string;
  }>();
  const [step, setStep] = useState<"info" | "portfolio" | "terms">("info");
  const [type, setType] = useState<"fan" | "artist">("fan");
  const [portfolio, setPortfolio] = useState<PortfolioValue>({
    sns: "",
    portfolioUrl: "",
    files: [],
  });
  const [age, setAge] = useState<AgeGroup>();
  const [nickname, setNickname] = useState("");
  const [checkedNickname, setCheckedNickname] = useState<string>();
  const [country, setCountry] = useState<string>(MY_COUNTRY);
  const [agreed, setAgreed] = useState<string[]>([]);
  const [leaveVisible, setLeaveVisible] = useState(false);
  const [portfolioErrors, setPortfolioErrors] = useState(false);
  const [leaving, setLeaving] = useState<"back" | "login">();
  const { complete, loading, emailTaken, clearEmailTaken } = useCompleteSignup("google");
  const signupTerms = useSignupTerms(type);
  const isArtist = type === "artist";
  const infoReady =
    (isArtist || age !== undefined) &&
    checkedNickname !== undefined &&
    checkedNickname === normalizeName(nickname, isArtist);
  const canNext = {
    info: infoReady,
    portfolio: hasPortfolioSource(portfolio),
    terms: signupTerms.hasRequired(agreed),
  }[step];

  // 나가기로 정하면 막기를 풀고 나서 이동한다 (이전 화면 · 이메일 로그인)
  const leave = () => {
    discardGoogleSignup(signupToken);
    setLeaving("back");
  };

  const back = () => {
    if (step === "terms") {
      setStep(isArtist ? "portfolio" : "info");
      return;
    }
    if (step === "portfolio") {
      setStep("info");
      return;
    }
    if (age || nickname) {
      setLeaveVisible(true);
      return;
    }
    leave();
  };

  // 기기 뒤로 가기·스와이프도 화면 뒤로 버튼과 같게 처리한다. 가입 요청 중에는 기기 뒤로 가기를 무시하고
  // (화면은 진행 안내가 덮음), 완료 이동은 막지 않게 화면 제거 막기는 풀어 둔다
  // 안드로이드 기기 뒤로 가기는 여기서 먼저 받아 끝낸다. 내비게이션까지 가면 화면 제거 막기와
  // 이중으로 처리돼 확인 창에서 '계속 작성'을 눌러도 화면이 닫히는 일이 있었다
  useAndroidBack(!leaving, () => {
    if (!loading) back();
  });
  usePreventRemove(!loading && !leaving, () => back());
  useEffect(() => {
    if (leaving === "back") router.back();
    if (leaving === "login") router.replace({ pathname: "/auth/login", params: { email } });
  }, [leaving, email]);

  const next = () => {
    // 포트폴리오 주소 형식이 틀리면 넘어가지 않고 칸 아래에 바로 알려 준다
    if (step === "portfolio" && !canLeavePortfolio(portfolio)) {
      setPortfolioErrors(true);
      return;
    }
    if (step === "info") {
      setStep(isArtist ? "portfolio" : "terms");
      return;
    }
    if (step === "portfolio") {
      setStep("terms");
      return;
    }
    complete({
      profile: { role: type, nickname, age, country },
      terms: signupTerms.terms,
      agreed,
      portfolio,
      send: (body) => completeGoogleSignup({ ...body, signupToken }),
    });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="h-14 justify-center px-4">
        <Pressable onPress={back} hitSlop={8} accessibilityLabel={t("뒤로 가기")}>
          <ChevronLeft size={26} color={colors.ink} />
        </Pressable>
      </View>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          {step === "info" ? (
            <View className="gap-5">
              <Text className="font-bold text-[22px]">거의 다 왔어요</Text>
              <AuthInput
                label="이메일"
                value={email}
                editable={false}
                message="Google 계정 이메일이에요 · 바꿀 수 없어요"
              />
              <View>
                <Text className="mb-2 font-medium text-[13px] text-[#4D4D4D]">가입 유형</Text>
                <View className="gap-4">
                  <RadioCard
                    title="팬"
                    description="좋아하는 작가의 굿즈 제작에 탑승해요"
                    selected={type === "fan"}
                    onPress={() => setType("fan")}
                  />
                  <RadioCard
                    title="작가"
                    description="굿즈 공동제작을 열고 팬과 함께 만들어요"
                    selected={type === "artist"}
                    onPress={() => setType("artist")}
                  />
                </View>
              </View>
              {!isArtist && <AgeChips value={age} onChange={setAge} />}
              <NicknameField
                artist={isArtist}
                value={nickname}
                checked={checkedNickname}
                onChange={(value) => {
                  setNickname(value);
                  if (normalizeName(value, isArtist) !== checkedNickname)
                    setCheckedNickname(undefined);
                }}
                onChecked={setCheckedNickname}
              />
              <CountrySelect value={country} onChange={setCountry} />
            </View>
          ) : step === "portfolio" ? (
            <StepPortfolio value={portfolio} onChange={setPortfolio} showErrors={portfolioErrors} />
          ) : (
            <TermsAgreement
              terms={signupTerms.terms}
              agreed={agreed}
              onChange={setAgreed}
              loading={signupTerms.loading}
              slow={signupTerms.slow}
              failed={signupTerms.failed}
              onRetry={signupTerms.retry}
            />
          )}
        </ScrollView>
        <View className="px-5 pb-3">
          <PrimaryAction
            label={step === "terms" ? "가입하기" : "다음"}
            onPress={next}
            enabled={canNext}
            loading={loading}
          />
        </View>
      </KeyboardAvoidingView>
      {/* 가입 완료 요청 중에는 화면을 덮어 뒤로 가기·중복 탭을 막는다 */}
      <CheckingOverlay visible={loading} label={SIGNUP_FINISHING} />
      <ConfirmDialog
        visible={leaveVisible}
        title="가입을 그만둘까요?"
        description="입력한 내용은 저장되지 않아요"
        cancelLabel="그만두기"
        confirmLabel="계속 작성"
        onCancel={() => {
          setLeaveVisible(false);
          leave();
        }}
        onConfirm={() => setLeaveVisible(false)}
        onDismiss={() => setLeaveVisible(false)}
      />
      <ConfirmDialog
        visible={emailTaken}
        title="이메일로 가입한 계정이에요"
        description="로그인 화면에서 이메일로 로그인해 주세요"
        confirmLabel="로그인으로 가기"
        single
        onCancel={clearEmailTaken}
        onConfirm={() => {
          clearEmailTaken();
          setLeaving("login");
        }}
      />
    </SafeAreaView>
  );
}
