import { Pressable } from "react-native";
import GoogleIcon from "@/assets/icons/start/login/google.svg";
import Text from "@/shared/components/ui/Text";

export default function GoogleButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className="h-[52px] flex-row items-center justify-center gap-2 rounded-xl border border-navy bg-card"
    >
      <GoogleIcon width={20} height={20} />
      <Text className="font-bold text-[16px] text-navy">Google로 계속하기</Text>
    </Pressable>
  );
}
