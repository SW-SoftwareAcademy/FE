import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { changePassword, checkResetToken } from "@/features/auth/api/passwordResetApi";
import AuthInput from "@/features/auth/components/AuthInput";
import CheckingOverlay from "@/features/auth/components/CheckingOverlay";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import { PASSWORD_RULE } from "@/features/auth/constants";
import { isValidPassword } from "@/features/auth/lib/validators";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function Header() {
  const t = useT();
  return (
    <View className="h-14 flex-row items-center px-4">
      <Pressable
        onPress={() => router.replace("/auth/login")}
        hitSlop={8}
        accessibilityLabel={t("닫기")}
        className="w-10"
      >
        <X size={24} color={colors.ink} />
      </Pressable>
      <Text className="flex-1 text-center font-bold text-[16px]">새 비밀번호 설정</Text>
      <View className="w-10" />
    </View>
  );
}

function Expired() {
  return (
    <View className="flex-1">
      <View className="flex-1 px-5 pt-6">
        <Text className="font-bold text-[22px]">링크가 만료됐어요</Text>
        <Text className="mt-2 text-[13px] leading-[21px] text-sub">
          비밀번호 재설정 링크는 메일을 받은 뒤 30분 동안 한 번만 쓸 수 있어요. 다시 요청하면 새
          링크를 보내드려요.
        </Text>
      </View>
      <View className="px-5 pb-3">
        <PrimaryAction
          label="다시 요청하기"
          enabled
          onPress={() => router.replace("/auth/password")}
        />
      </View>
    </View>
  );
}

export default function PasswordReset() {
  // 메일 링크(https://api.timeto.asia/auth/password/reset?token=… · Android 앱 링크)로 들어온다
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  // 변경 요청에서 링크가 이미 쓰였거나 만료됐다고 확인된 경우 (AUTH400_05·06)
  const [linkDead, setLinkDead] = useState(false);
  // 지금 비밀번호와 같아 거절된 경우 (AUTH400_09, P10)
  const [samePassword, setSamePassword] = useState(false);
  const ruleError = password.length > 0 && !isValidPassword(password);
  const mismatch = confirm.length > 0 && confirm !== password;
  const valid = isValidPassword(password) && confirm === password;

  // 화면을 열 때 한 번 확인 (확인하지 못했으면 입력하게 두고 변경 요청에서 서버가 다시 확인한다)
  const { data: tokenState } = useQuery({
    queryKey: ["passwordResetToken", token],
    queryFn: async () => {
      const state = await checkResetToken(token);
      if (state === "network") {
        useToastStore.getState().show("연결이 불안정해요. 잠시 후 다시 시도해 주세요");
      }
      return state === "expired" ? "expired" : "valid";
    },
    retry: false,
    gcTime: 0,
    staleTime: Infinity,
  });

  const submit = async () => {
    setLoading(true);
    const result = await changePassword(token ?? "", password, confirm);
    setLoading(false);
    if (!result.ok && result.reason === "expired") {
      setLinkDead(true);
      return;
    }
    if (!result.ok && result.reason === "samePassword") {
      setSamePassword(true);
      return;
    }
    if (!result.ok) {
      useToastStore
        .getState()
        .show(
          (result.reason === "rejected" && result.message) ||
            "연결이 불안정해요. 잠시 후 다시 시도해 주세요",
        );
      return;
    }
    // 서버가 모든 기기의 로그인을 끝냈다
    useToastStore.getState().show("비밀번호를 바꿨어요.\n새 비밀번호로 로그인해 주세요");
    router.replace({ pathname: "/auth/login", params: { email: result.email ?? "" } });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <Header />
      <CheckingOverlay visible={tokenState === undefined} label="링크를 확인하고 있어요" />
      {tokenState === "expired" || linkDead ? (
        <Expired />
      ) : (
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, gap: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            <AuthInput
              label="새 비밀번호"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setSamePassword(false);
              }}
              placeholder={PASSWORD_RULE}
              secure
              status={
                ruleError || samePassword
                  ? "error"
                  : isValidPassword(password)
                    ? "success"
                    : undefined
              }
              message={
                samePassword
                  ? "이전 비밀번호와 같은 비밀번호는 쓸 수 없어요"
                  : ruleError
                    ? PASSWORD_RULE
                    : isValidPassword(password)
                      ? "사용할 수 있어요"
                      : undefined
              }
            />
            <AuthInput
              label="새 비밀번호 확인"
              value={confirm}
              onChangeText={setConfirm}
              placeholder="비밀번호 다시 입력"
              secure
              status={mismatch ? "error" : valid ? "success" : undefined}
              message={
                mismatch ? "비밀번호가 일치하지 않아요" : valid ? "비밀번호가 일치해요" : undefined
              }
            />
          </ScrollView>
          <View className="px-5 pb-3">
            <PrimaryAction label="변경하기" onPress={submit} enabled={valid} loading={loading} />
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}
