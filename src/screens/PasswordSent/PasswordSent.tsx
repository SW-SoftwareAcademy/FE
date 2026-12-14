import { router, useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sendResetMail } from "@/features/auth/api/passwordResetApi";
import PrimaryAction from "@/features/auth/components/PrimaryAction";
import { RESEND_SECONDS } from "@/features/auth/constants";
import useCountdown from "@/features/auth/hooks/useCountdown";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

export default function PasswordSent() {
  const t = useT();
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const { seconds, restart } = useCountdown(RESEND_SECONDS);
  // 프로필 편집에서 온 로그인 상태면 메일만 보낸 것이라 세션을 유지한 채 프로필 편집으로 돌아간다
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="" />
      <View className="flex-1 items-center justify-center px-5 pb-20">
        <Text className="font-bold text-[20px]">재설정 요청을 받았어요</Text>
        {/* 서버는 가입 여부와 관계없이 같은 성공 응답을 주므로 메일 도착을 단정하지 않는다 */}
        <Text className="mt-3 text-center text-[14px] leading-[22px] text-sub">
          {t("{{email}} 으로 메일이 오면\n링크에서 새 비밀번호를 설정해 주세요", { email })}
        </Text>
        <Pressable
          onPress={async () => {
            const result = await sendResetMail(email);
            if (!result.ok) {
              useToastStore
                .getState()
                .show(
                  result.reason === "limited" && result.retryAfterSeconds
                    ? t("{{n}}초 뒤에 다시 보낼 수 있어요", { n: result.retryAfterSeconds })
                    : (result.reason === "rejected" && result.message) ||
                        "연결이 불안정해요. 잠시 후 다시 시도해 주세요",
                );
              return;
            }
            // 서버가 알려준 재발송 대기 시간(60초)으로 카운트다운
            restart(result.resendAfterSeconds ?? RESEND_SECONDS);
            useToastStore.getState().show("재설정 요청을 다시 보냈어요");
          }}
          disabled={seconds > 0}
          className="mt-8"
        >
          <Text className={`font-medium text-[14px] underline ${seconds > 0 ? "text-sub" : ""}`}>
            {seconds > 0 ? t("메일 다시 보내기 ({{n}}초)", { n: seconds }) : "메일 다시 보내기"}
          </Text>
        </Pressable>
      </View>
      <View className="px-5 pb-3">
        <PrimaryAction
          label={isLoggedIn ? "프로필 편집으로 돌아가기" : "로그인으로 돌아가기"}
          enabled
          onPress={() =>
            isLoggedIn
              ? router.dismissTo("/profile-edit")
              : router.replace({ pathname: "/auth/login", params: { email } })
          }
        />
      </View>
    </SafeAreaView>
  );
}
