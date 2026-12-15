import { router, usePreventRemove } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  canLeavePortfolio,
  hasPortfolioSource,
  type PortfolioValue,
  StepPortfolio,
} from "@/features/artistApply/components/ApplySteps";
import AgeChips from "@/features/auth/components/AgeChips";
import AuthInput from "@/features/auth/components/AuthInput";
import CheckingOverlay from "@/features/auth/components/CheckingOverlay";
import CountrySelect from "@/features/auth/components/CountrySelect";
import EmailVerifyField from "@/features/auth/components/EmailVerifyField";
import NicknameField from "@/features/auth/components/NicknameField";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import TermsAgreement from "@/features/auth/components/TermsAgreement";
import { type AgeGroup, PASSWORD_RULE } from "@/features/auth/constants";
import { createEmailSignup } from "@/features/auth/api/signupApi";
import useAndroidBack from "@/shared/hooks/useAndroidBack";
import useCompleteSignup, { SIGNUP_FINISHING } from "@/features/auth/hooks/useCompleteSignup";
import useSignupTerms from "@/features/auth/hooks/useSignupTerms";
import { isValidPassword, normalizeName } from "@/features/auth/lib/validators";
import StepHeader from "@/shared/components/layout/StepHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import RadioCard from "@/shared/components/ui/RadioCard";
import Text from "@/shared/components/ui/Text";
import { MY_COUNTRY } from "@/shared/constants/country";

type StepKey = "type" | "info" | "portfolio" | "terms";

const STEPS: Record<"fan" | "artist", StepKey[]> = {
  fan: ["type", "info", "terms"],
  artist: ["type", "info", "portfolio", "terms"],
};

export default function Signup() {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<"fan" | "artist">("fan");
  const [portfolio, setPortfolio] = useState<PortfolioValue>({
    sns: "",
    portfolioUrl: "",
    files: [],
  });
  const [country, setCountry] = useState<string>(MY_COUNTRY);
  const [age, setAge] = useState<AgeGroup>();
  const [nickname, setNickname] = useState("");
  const [checkedNickname, setCheckedNickname] = useState<string>();
  const [email, setEmail] = useState("");
  const [verificationToken, setVerificationToken] = useState<string>();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agreed, setAgreed] = useState<string[]>([]);
  const [leaveVisible, setLeaveVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [portfolioErrors, setPortfolioErrors] = useState(false);
  const { complete, loading, emailTaken, clearEmailTaken } = useCompleteSignup("email", () => {
    setVerificationToken(undefined);
    setStep(2);
  });
  const signupTerms = useSignupTerms(type);
  const [sendSignup] = useState(createEmailSignup);

  const emailVerified = verificationToken !== undefined;
  const isArtist = type === "artist";
  const steps = STEPS[type];
  const current = steps[step - 1];
  const passwordOk = isValidPassword(password);
  const confirmOk = passwordOk && confirm === password;
  const infoReady =
    (isArtist || age !== undefined) &&
    checkedNickname !== undefined &&
    checkedNickname === normalizeName(nickname, isArtist) &&
    emailVerified &&
    confirmOk;
  const dirty = Boolean(age || nickname || email || password);
  const canNext = {
    type: true,
    info: infoReady,
    portfolio: hasPortfolioSource(portfolio),
    terms: signupTerms.hasRequired(agreed),
  }[current];

  const next = () => {
    // 포트폴리오 주소 형식이 틀리면 넘어가지 않고 칸 아래에 바로 알려 준다
    if (current === "portfolio" && !canLeavePortfolio(portfolio)) {
      setPortfolioErrors(true);
      return;
    }
    if (step < steps.length) {
      setStep(step + 1);
      return;
    }
    complete({
      profile: { role: type, nickname, age, country },
      terms: signupTerms.terms,
      agreed,
      portfolio,
      email,
      send: (body) =>
        sendSignup({
          ...body,
          email,
          verificationToken: verificationToken ?? "",
          password,
          passwordConfirm: confirm,
        }),
    });
  };

  // 나가기로 정하면 막기를 풀고 나서 이전 화면으로
  const leave = () => setLeaving(true);

  const back = () => {
    if (current === "info" && dirty) {
      setLeaveVisible(true);
      return;
    }
    if (step > 1) setStep(step - 1);
    else leave();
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
    if (leaving) router.back();
  }, [leaving]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <StepHeader title="회원가입" step={step} total={steps.length} onBack={back} />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 28, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          {current === "type" && (
            <View>
              <Text className="font-bold text-[20px]">어떤 분으로 함께하시나요?</Text>
              <Text className="mt-1.5 text-[13px] text-sub">
                가입 유형에 따라 입력할 정보가 달라져요
              </Text>
              <View className="mt-4 gap-6">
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
              <View className="mt-8">
                <CountrySelect value={country} onChange={setCountry} />
              </View>
            </View>
          )}
          {current === "info" && (
            <View className="gap-5">
              <Text className="font-bold text-[20px]">기본 정보를 입력해 주세요</Text>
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
              <EmailVerifyField
                value={email}
                verified={emailVerified}
                onChange={setEmail}
                onVerified={setVerificationToken}
              />
              <AuthInput
                label="비밀번호"
                value={password}
                onChangeText={setPassword}
                placeholder={PASSWORD_RULE}
                secure
                status={password ? (passwordOk ? "success" : "error") : undefined}
                message={password ? (passwordOk ? "사용할 수 있어요" : PASSWORD_RULE) : undefined}
              />
              <AuthInput
                label="비밀번호 확인"
                value={confirm}
                onChangeText={setConfirm}
                placeholder="비밀번호 다시 입력"
                secure
                status={confirm ? (confirmOk ? "success" : "error") : undefined}
                message={
                  confirm
                    ? confirmOk
                      ? "비밀번호가 일치해요"
                      : "비밀번호가 일치하지 않아요"
                    : undefined
                }
              />
            </View>
          )}
          {current === "portfolio" && (
            <StepPortfolio value={portfolio} onChange={setPortfolio} showErrors={portfolioErrors} />
          )}
          {current === "terms" && (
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
          {current === "info" && isArtist && (
            <View className="mb-3 rounded-xl bg-card px-4 py-3">
              <Text className="text-[13px] leading-[19px] text-sub">
                다음 단계에서 SNS나 포트폴리오를 받아요 · 승인되면 공동제작을 열 수 있어요
              </Text>
            </View>
          )}
          <PrimaryAction
            label={current === "terms" ? "가입하기" : "다음"}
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
        title="회원가입을 그만둘까요?"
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
        title="이미 가입된 이메일이에요"
        description="다른 이메일로 다시 입력해 주세요"
        confirmLabel="이메일 다시 입력"
        single
        onCancel={clearEmailTaken}
        onConfirm={() => {
          clearEmailTaken();
          setEmail("");
          setVerificationToken(undefined);
          setStep(2);
        }}
      />
    </SafeAreaView>
  );
}
