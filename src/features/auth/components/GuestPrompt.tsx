import { Image } from "expo-image";
import { router } from "expo-router";
import { View } from "react-native";
import CenterButton from "@/shared/components/ui/CenterButton";
import Text from "@/shared/components/ui/Text";

// 로그인이 필요할 때 나오는 까치 (배경은 앱 바탕색과 같다)
export const loginMagpie = require("@/assets/images/common/login-magpie.webp");

interface GuestPromptProps {
  title: string;
  description: string;
  bottomInset?: number;
  // true 면 '회원가입' 링크도 함께 (기본은 로그인 버튼만 · 회원가입은 로그인 화면 아래 링크로)
  signUp?: boolean;
}

export default function GuestPrompt({
  title,
  description,
  bottomInset = 0,
  signUp = false,
}: GuestPromptProps) {
  return (
    <View
      className="flex-1 items-center justify-center px-5"
      style={{ paddingBottom: bottomInset }}
    >
      <Image source={loginMagpie} style={{ width: 120, height: 173 }} contentFit="contain" />
      <Text className="mt-4 font-bold text-[18px]">{title}</Text>
      <Text className="mt-1.5 text-center text-[13px] text-sub">{description}</Text>
      <CenterButton
        label="로그인"
        className="mt-6"
        onPress={() => router.push({ pathname: "/auth/login", params: { back: "1" } })}
        secondary={
          signUp
            ? {
                label: "회원가입",
                onPress: () => router.push({ pathname: "/auth/signup", params: { back: "1" } }),
              }
            : undefined
        }
      />
    </View>
  );
}
