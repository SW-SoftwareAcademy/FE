import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { resetPassword } from "@/features/auth/api/authApi";
import AuthInput from "@/features/auth/components/AuthInput";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import { PASSWORD_RULE } from "@/features/auth/constants";
import { isValidPassword } from "@/features/auth/lib/validators";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function Header() {
  return (
    <View className="h-14 flex-row items-center px-4">
      <Pressable
        onPress={() => router.replace("/auth/login")}
        hitSlop={8}
        accessibilityLabel="닫기"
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
  const { email = "", expired } = useLocalSearchParams<{ email?: string; expired?: string }>();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const ruleError = password.length > 0 && !isValidPassword(password);
  const mismatch = confirm.length > 0 && confirm !== password;
  const valid = isValidPassword(password) && confirm === password;

  const submit = async () => {
    setLoading(true);
    await resetPassword(email, password);
    setLoading(false);
    useToastStore.getState().show("비밀번호를 바꿨어요.\n새 비밀번호로 로그인해 주세요");
    router.replace({ pathname: "/auth/login", params: { email } });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <Header />
      {expired === "1" ? (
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
              onChangeText={setPassword}
              placeholder={PASSWORD_RULE}
              secure
              status={ruleError ? "error" : isValidPassword(password) ? "success" : undefined}
              message={
                ruleError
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
