import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { loginWithEmail } from "@/features/auth/api/loginApi";
import AuthInput from "@/features/auth/components/AuthInput";
import CheckingOverlay from "@/features/auth/components/CheckingOverlay";
import GoogleButton from "@/features/auth/components/GoogleButton";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import SuspendedDialog from "@/features/auth/components/SuspendedDialog";
import { LOGIN_LOCK_COUNT, LOGIN_LOCK_MINUTES } from "@/features/auth/constants";
import useFinishSignIn from "@/features/auth/hooks/useFinishSignIn";
import useGoogleSignIn from "@/features/auth/hooks/useGoogleSignIn";
import { prefetchSignupTerms } from "@/features/auth/hooks/useSignupTerms";
import type { Suspension } from "@/features/auth/lib/suspension";
import { isEmail } from "@/features/auth/lib/validators";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} className="py-1">
      <Text className="font-medium text-[14px] text-[#5E5E5E] underline">{label}</Text>
    </Pressable>
  );
}

export default function Login() {
  const t = useT();
  const params = useLocalSearchParams<{ email?: string; back?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [lockMinutes, setLockMinutes] = useState<number>();
  const [suspended, setSuspended] = useState<string>();
  const [suspension, setSuspension] = useState<Suspension>();
  const finish = useFinishSignIn();
  const google = useGoogleSignIn();
  const emailError = emailTouched && email.length > 0 && !isEmail(email);
  const canSubmit = isEmail(email) && password.length > 0;
  const canGoBack = params.back === "1" && router.canGoBack();

  // 가입 약관은 고정 값이라 로그인 화면에서 미리 받아 둔다 (가입 마지막 단계에서 기다리지 않게)
  useEffect(() => {
    prefetchSignupTerms();
  }, []);

  const submit = async () => {
    setLoading(true);
    setError(undefined);
    const result = await loginWithEmail(email, password);
    setLoading(false);

    if (result.ok) {
      finish(result.user);
      return;
    }
    if (result.reason === "network") {
      useToastStore.getState().show("연결이 불안정해요. 잠시 후 다시 시도해 주세요");
      return;
    }
    if (result.reason === "timeout") {
      useToastStore.getState().show("응답이 늦어지고 있어요 · 잠시 후 다시 시도해 주세요");
      return;
    }
    setPassword("");
    if (result.reason === "locked") {
      setLockMinutes(
        result.retryAfterSeconds ? Math.ceil(result.retryAfterSeconds / 60) : LOGIN_LOCK_MINUTES,
      );
      return;
    }
    if (result.reason === "suspended") {
      // 정지 계정은 사유·기간·문의 방법을, 그 밖의 이용 불가(탈퇴 등)는 서버 문구를 보여 준다
      if (result.suspension) {
        setSuspension(result.suspension);
        return;
      }
      setSuspended(result.message || "자세한 내용은 고객센터로 문의해 주세요");
      return;
    }
    setError(
      result.reason === "other" && result.message
        ? result.message
        : "이메일 또는 비밀번호가 맞지 않아요",
    );
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="h-14 flex-row items-center px-4">
        {/* 이전 화면이 없으면(로그아웃 · 세션 만료로 바로 온 경우) 뒤로 가기는 홈으로 */}
        <Pressable
          onPress={() => (canGoBack ? router.back() : router.replace("/"))}
          hitSlop={8}
          accessibilityLabel={t("뒤로 가기")}
        >
          <ChevronLeft size={26} color={colors.ink} />
        </Pressable>
      </View>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 48, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-center font-bold text-[22px] text-navy">로그인</Text>
          <View className="mt-12 gap-3">
            <AuthInput
              label="이메일"
              value={email}
              onChangeText={(text) => {
                setEmail(text.trim());
                setError(undefined);
              }}
              onBlur={() => setEmailTouched(true)}
              placeholder="이메일 주소"
              keyboardType="email-address"
              autoComplete="email"
              status={emailError ? "error" : undefined}
              message={emailError ? "이메일 형식이 맞지 않아요" : undefined}
            />
            <AuthInput
              label="비밀번호"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError(undefined);
              }}
              placeholder="비밀번호"
              secure
              autoComplete="password"
              status={error ? "error" : undefined}
              message={error}
            />
          </View>
          <PrimaryAction
            label="로그인"
            onPress={submit}
            enabled={canSubmit}
            loading={loading}
            className="mt-7"
          />
          <View className="mt-3 items-center">
            <TextLink
              label="비밀번호 찾기"
              onPress={() => router.push({ pathname: "/auth/password", params: { email } })}
            />
          </View>
          <View className="mt-12 flex-row items-center gap-3">
            <View className="h-px flex-1 bg-[#E5E5E5]" />
            <Text className="text-[13px] text-sub">또는</Text>
            <View className="h-px flex-1 bg-[#E5E5E5]" />
          </View>
          <View className="mt-6">
            <GoogleButton onPress={google.start} />
          </View>
          <View className="mt-16 flex-row items-center justify-center gap-1">
            <Text className="text-[15px] text-sub">아직 계정이 없나요?</Text>
            <TextLink
              label="회원가입"
              onPress={() =>
                router.push({
                  pathname: "/auth/signup",
                  params: { back: params.back, entry: String(Date.now()) },
                })
              }
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <CheckingOverlay visible={google.checking} label="Google 계정을 확인하고 있어요" />
      <ConfirmDialog
        visible={lockMinutes !== undefined}
        title="로그인을 잠시 멈췄어요"
        description={t("{{n}}회 연속으로 맞지 않아\n{{minutes}}분 뒤에 다시 시도할 수 있어요", {
          n: LOGIN_LOCK_COUNT,
          minutes: lockMinutes ?? LOGIN_LOCK_MINUTES,
        })}
        cancelLabel="닫기"
        confirmLabel="비밀번호 찾기"
        onCancel={() => setLockMinutes(undefined)}
        onConfirm={() => {
          setLockMinutes(undefined);
          router.push({ pathname: "/auth/password", params: { email } });
        }}
      />
      <ConfirmDialog
        visible={suspended !== undefined}
        title="이용할 수 없는 계정이에요"
        description={suspended}
        confirmLabel="확인"
        single
        onCancel={() => setSuspended(undefined)}
        onConfirm={() => setSuspended(undefined)}
      />
      <SuspendedDialog
        suspension={suspension ?? google.suspension}
        onClose={() => {
          setSuspension(undefined);
          google.clearSuspension();
        }}
      />
    </SafeAreaView>
  );
}
