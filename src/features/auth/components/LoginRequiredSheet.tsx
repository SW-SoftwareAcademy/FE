import { Pressable, View } from "react-native";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";

interface LoginRequiredSheetProps {
  visible: boolean;
  title?: string;
  onClose: () => void;
  onLogin: () => void;
  onSignUp: () => void;
}

export default function LoginRequiredSheet({
  visible,
  title = "로그인하고 이용해요",
  onClose,
  onLogin,
  onSignUp,
}: LoginRequiredSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="pb-6">
        <Text className="font-bold text-[18px]">{title}</Text>
        <Text className="mt-1.5 text-[13px] text-sub">로그인하면 보던 화면으로 바로 돌아와요</Text>
        <Pressable
          onPress={onLogin}
          className="mt-8 h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
        >
          <Text className="font-bold text-[16px] text-white">로그인</Text>
        </Pressable>
        <Pressable
          onPress={onSignUp}
          className="mt-3 h-[52px] items-center justify-center rounded-[10px] border border-navy bg-card"
        >
          <Text className="font-bold text-[16px] text-navy">회원가입</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}
