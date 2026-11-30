import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { requestEmailCode, verifyEmailCode } from "@/features/auth/api/signupApi";
import AuthInput, { FieldMessage, SideButton } from "@/features/auth/components/AuthInput";
import { CODE_LENGTH, CODE_MAX_TRIES, CODE_SECONDS } from "@/features/auth/constants";
import useCountdown from "@/features/auth/hooks/useCountdown";
import { formatTimer, isEmail } from "@/features/auth/lib/validators";
import Text from "@/shared/components/ui/Text";
import { tr, useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";

// 서버가 같은 이메일은 60초에 한 번만 보낸다 (AUTH429_02)
const RESEND_AFTER = 60;

// 발송 제한 안내: 짧으면 남은 초, 길면 하루 한도(10회)에 걸린 것
const limitMessage = (retryAfterSeconds?: number) =>
  retryAfterSeconds !== undefined && retryAfterSeconds <= RESEND_AFTER
    ? tr("{{n}}초 뒤에 다시 보낼 수 있어요", { n: retryAfterSeconds })
    : "오늘은 인증 메일을 더 보낼 수 없어요. 내일 다시 시도해 주세요";
const showError = (message?: string) =>
  useToastStore.getState().show(message || "연결이 불안정해요. 잠시 후 다시 시도해 주세요");

interface EmailVerifyFieldProps {
  value: string;
  verified: boolean;
  onChange: (value: string) => void;
  onVerified: (verificationToken: string) => void;
}

export default function EmailVerifyField({
  value,
  verified,
  onChange,
  onVerified,
}: EmailVerifyFieldProps) {
  const t = useT();
  const [sentTo, setSentTo] = useState<string>();
  const [code, setCode] = useState("");
  const [tries, setTries] = useState(0);
  const [emailError, setEmailError] = useState<"format" | "taken">();
  const [codeError, setCodeError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const { seconds, restart } = useCountdown(0);
  const expired = sentTo !== undefined && seconds === 0;
  const exhausted = tries >= CODE_MAX_TRIES;
  const canResend = expired || exhausted || seconds <= CODE_SECONDS - RESEND_AFTER;

  const request = async () => {
    if (!isEmail(value)) {
      setEmailError("format");
      return;
    }
    setBusy(true);
    const result = await requestEmailCode(value);
    setBusy(false);
    if (!result.ok && result.reason === "taken") {
      setEmailError("taken");
      return;
    }
    if (!result.ok && result.reason === "limited") {
      useToastStore.getState().show(limitMessage(result.retryAfterSeconds));
      return;
    }
    if (!result.ok) {
      showError(result.reason === "other" ? result.message : undefined);
      return;
    }
    setSentTo(value);
    setCode("");
    setTries(0);
    setCodeError(undefined);
    restart(result.expiresInSeconds ?? CODE_SECONDS);
    useToastStore.getState().show("인증번호를 보냈어요");
  };

  const verify = async () => {
    setBusy(true);
    const result = await verifyEmailCode(value, code);
    setBusy(false);
    if (result.ok) {
      onVerified(result.verificationToken);
      return;
    }
    if (result.reason === "network" || result.reason === "other") {
      showError(result.reason === "other" ? result.message : undefined);
      return;
    }
    if (result.reason === "expired") {
      // 서버 기준으로 3분이 지났으면 타이머도 끝내 재전송을 열어 준다
      restart(0);
      return;
    }
    // 틀린 횟수는 서버 값(failedAttempts)을 쓰고, 없으면(발송 이력 없음) 화면에서 센다
    const nextTries =
      result.reason === "wrong" ? (result.failedAttempts ?? tries + 1) : CODE_MAX_TRIES;
    setTries(nextTries);
    setCodeError(
      nextTries >= CODE_MAX_TRIES
        ? t("{{n}}번 틀렸어요. 재전송으로 새 인증번호를 받아 주세요", { n: CODE_MAX_TRIES })
        : t("인증번호가 맞지 않아요 ({{tries}}/{{max}})", {
            tries: nextTries,
            max: CODE_MAX_TRIES,
          }),
    );
  };

  if (verified) {
    return (
      <AuthInput
        label="이메일"
        value={value}
        status="success"
        message="이메일 인증을 마쳤어요"
        action={<SideButton label="인증 완료" onPress={() => undefined} done />}
      />
    );
  }

  const emailMessage =
    emailError === "taken" ? (
      <Text className="font-bold text-[12px] text-terra">
        이미 가입된 이메일이에요 ·{" "}
        <Text
          className="font-bold text-[12px] text-terra underline"
          onPress={() => router.replace({ pathname: "/auth/login", params: { email: value } })}
        >
          로그인하기
        </Text>
      </Text>
    ) : emailError === "format" ? (
      "이메일 형식이 맞지 않아요"
    ) : sentTo ? (
      t("{{email}}으로 인증번호를 보냈어요", { email: sentTo })
    ) : undefined;

  return (
    <View className="gap-3">
      <AuthInput
        label="이메일"
        value={value}
        onChangeText={(text) => {
          setEmailError(undefined);
          onChange(text.trim());
        }}
        editable={sentTo === undefined}
        placeholder="이메일 주소"
        keyboardType="email-address"
        status={emailError ? "error" : undefined}
        message={emailMessage}
        action={
          <SideButton
            label={sentTo ? "재전송" : "인증 요청"}
            onPress={request}
            disabled={busy || !value || (sentTo !== undefined && !canResend)}
          />
        }
      />
      {sentTo && (
        <View>
          <AuthInput
            label="인증번호"
            value={code}
            onChangeText={(text) => {
              setCodeError(undefined);
              setCode(text.replace(/\D/g, "").slice(0, CODE_LENGTH));
            }}
            placeholder={t("{{n}}자리 숫자", { n: CODE_LENGTH })}
            keyboardType="number-pad"
            status={codeError || expired ? "error" : undefined}
            right={
              <Text className="font-medium text-[14px] text-terra">{formatTimer(seconds)}</Text>
            }
            action={
              <SideButton
                label="확인"
                onPress={verify}
                disabled={busy || code.length !== CODE_LENGTH || expired || exhausted}
              />
            }
          />
          {expired && !codeError ? (
            <FieldMessage status="error">인증 시간이 지났어요. 재전송해 주세요</FieldMessage>
          ) : codeError ? (
            <FieldMessage status="error">{codeError}</FieldMessage>
          ) : (
            <FieldMessage status={undefined}>메일이 안 오면 스팸함을 확인해 주세요</FieldMessage>
          )}
          <Pressable
            onPress={() => {
              setSentTo(undefined);
              restart(0);
            }}
            className="mt-1 self-start py-1"
          >
            <Text className="text-[12px] text-sub underline">이메일 바꾸기</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
