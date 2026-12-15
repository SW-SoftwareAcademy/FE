import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import { loginMagpie } from "@/features/auth/components/GuestPrompt";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";

interface LoginRequiredSheetProps {
  visible: boolean;
  title?: string;
  onClose: () => void;
  onLogin: () => void;
}

export default function LoginRequiredSheet({
  visible,
  title = "로그인하고 이용해요",
  onClose,
  onLogin,
}: LoginRequiredSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="pb-6">
        <View className="flex-row items-center gap-3">
          <View className="flex-1">
            <Text className="font-bold text-[18px]">{title}</Text>
            <Text className="mt-1.5 text-[13px] text-sub">
              로그인하면 보던 화면으로 바로 돌아와요
            </Text>
          </View>
          <Image source={loginMagpie} style={{ width: 64, height: 92 }} contentFit="contain" />
        </View>
        <Pressable
          onPress={onLogin}
          className="mt-6 h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
        >
          <Text className="font-bold text-[16px] text-white">로그인</Text>
        </Pressable>
        {/* 회원가입도 로그인 화면으로 보낸다 (로그인 화면 아래 회원가입 링크로 이어 간다) */}
        <Pressable
          onPress={onLogin}
          className="mt-3 h-[52px] items-center justify-center rounded-[10px] border border-navy bg-card"
        >
          <Text className="font-bold text-[16px] text-navy">회원가입</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}
