import { router, useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sendResetMail } from "@/features/auth/api/authApi";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import { RESEND_SECONDS } from "@/features/auth/constants";
import useCountdown from "@/features/auth/hooks/useCountdown";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";

export default function PasswordSent() {
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const { seconds, restart } = useCountdown(RESEND_SECONDS);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="" />
      <View className="flex-1 items-center justify-center px-5 pb-20">
        <Text className="font-bold text-[20px]">메일을 보냈어요</Text>
        <Text className="mt-3 text-center text-[14px] leading-[22px] text-sub">
          {email} 으로 보낸 링크에서{"\n"}새 비밀번호를 설정해 주세요
        </Text>
        <Pressable
          onPress={async () => {
            await sendResetMail(email);
            restart();
            useToastStore.getState().show("메일을 다시 보냈어요");
          }}
          disabled={seconds > 0}
          className="mt-8"
        >
          <Text className={`font-medium text-[14px] underline ${seconds > 0 ? "text-sub" : ""}`}>
            메일 다시 보내기{seconds > 0 ? ` (${seconds}초)` : ""}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push({ pathname: "/auth/password/reset", params: { email } })}
          className="mt-6"
        >
          <Text className="text-[12px] text-navy">메일 속 링크 열어보기 (테스트용)</Text>
        </Pressable>
      </View>
      <View className="px-5 pb-3">
        <PrimaryAction
          label="로그인으로 돌아가기"
          enabled
          onPress={() => router.replace({ pathname: "/auth/login", params: { email } })}
        />
      </View>
    </SafeAreaView>
  );
}
