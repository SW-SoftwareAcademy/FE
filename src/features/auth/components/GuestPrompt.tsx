import { router } from "expo-router";
import { View } from "react-native";
import CenterButton from "@/shared/components/ui/CenterButton";
import Text from "@/shared/components/ui/Text";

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
      <Text className="font-bold text-[18px]">{title}</Text>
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
