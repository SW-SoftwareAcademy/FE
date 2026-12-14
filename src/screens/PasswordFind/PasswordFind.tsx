import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sendResetMail } from "@/features/auth/api/passwordResetApi";
import AuthInput from "@/features/auth/components/AuthInput";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import { isEmail } from "@/features/auth/lib/validators";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";

export default function PasswordFind() {
  const t = useT();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const formatError = touched && email.length > 0 && !isEmail(email);

  const send = async () => {
    setLoading(true);
    const result = await sendResetMail(email);
    setLoading(false);

    if (result.ok) {
      router.push({ pathname: "/auth/password/sent", params: { email } });
      return;
    }
    if (result.reason === "network") {
      useToastStore.getState().show("연결이 불안정해요. 잠시 후 다시 시도해 주세요");
      return;
    }
    if (result.reason === "limited") {
      useToastStore
        .getState()
        .show(
          result.retryAfterSeconds
            ? t("{{n}}초 뒤에 다시 보낼 수 있어요", { n: result.retryAfterSeconds })
            : "잠시 후 다시 시도해 주세요",
        );
      return;
    }
    if (result.reason === "rejected") setError(result.message);
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="비밀번호 찾기" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="font-bold text-[22px] leading-[32px]">
            가입한 이메일로{"\n"}재설정 링크를 보내드려요
          </Text>
          <View className="mt-8">
            <AuthInput
              label="이메일"
              value={email}
              onChangeText={(text) => {
                setEmail(text.trim());
                setError(undefined);
              }}
              onBlur={() => setTouched(true)}
              placeholder="이메일 주소"
              keyboardType="email-address"
              status={formatError || error ? "error" : undefined}
              message={formatError ? "이메일 형식이 맞지 않아요" : error}
            />
          </View>
        </ScrollView>
        <View className="px-5 pb-3">
          <PrimaryAction
            label="재설정 메일 보내기"
            onPress={send}
            enabled={isEmail(email)}
            loading={loading}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
