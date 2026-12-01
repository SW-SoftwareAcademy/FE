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
}

export default function GuestPrompt({ title, description, bottomInset = 0 }: GuestPromptProps) {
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
        secondary={{
          label: "회원가입",
          onPress: () => router.push({ pathname: "/auth/signup", params: { back: "1" } }),
        }}
      />
    </View>
  );
}
