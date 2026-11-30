import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  hasPortfolioSource,
  type PortfolioValue,
  StepPortfolio,
} from "@/features/artistApply/components/ApplySteps";
import { discardGoogleSignup } from "@/features/auth/api/googleApi";
import AgeChips from "@/features/auth/components/AgeChips";
import AuthInput from "@/features/auth/components/AuthInput";
import CountrySelect from "@/features/auth/components/CountrySelect";
import NicknameField from "@/features/auth/components/NicknameField";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import TermsAgreement from "@/features/auth/components/TermsAgreement";
import type { AgeGroup } from "@/features/auth/constants";
import useCompleteSignup from "@/features/auth/hooks/useCompleteSignup";
import useSignupTerms from "@/features/auth/hooks/useSignupTerms";
import { normalizeName } from "@/features/auth/lib/validators";
import { googleSignup } from "@/shared/api/generated/auth/auth";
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
    discardGoogleSignup(signupToken);
    router.back();
  };

  const next = () => {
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
      send: (body) => googleSignup({ ...body, signupToken }),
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
            <StepPortfolio value={portfolio} onChange={setPortfolio} />
          ) : (
            <TermsAgreement
              terms={signupTerms.terms}
              agreed={agreed}
              onChange={setAgreed}
              loading={signupTerms.loading}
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
      <ConfirmDialog
        visible={leaveVisible}
        title="가입을 그만둘까요?"
        description="입력한 내용은 저장되지 않아요"
        cancelLabel="그만두기"
        confirmLabel="계속 작성"
        onCancel={() => {
          setLeaveVisible(false);
          discardGoogleSignup(signupToken);
          router.back();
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
          router.replace({ pathname: "/auth/login", params: { email } });
        }}
      />
    </SafeAreaView>
  );
}
