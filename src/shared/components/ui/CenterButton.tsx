import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface CenterButtonProps {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  // 바깥 여백만 받는다 (모양은 통일)
  className?: string;
  // 선택지가 두 개면 두 번째는 아래 밑줄 글자 버튼으로
  secondary?: { label: string; onPress: () => void };
}

// 빈 화면 · 오류 · 로그인 안내처럼 화면 가운데에 놓는 버튼.
// 남색 테두리 · 흰 바탕 · 남색 글자, 양끝이 둥근 알약 모양, 하단 고정 버튼보다 작게
export default function CenterButton({
  label,
  onPress,
  disabled = false,
  className = "",
  secondary,
}: CenterButtonProps) {
  return (
    <View className={`items-center ${className}`}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        className={`h-11 min-w-[140px] items-center justify-center rounded-full border border-navy bg-card px-7 active:bg-tint ${
          disabled ? "opacity-40" : ""
        }`}
      >
        <Text className="font-bold text-[15px] text-navy">{label}</Text>
      </Pressable>
      {secondary && (
        <Pressable
          onPress={secondary.onPress}
          accessibilityRole="button"
          hitSlop={8}
          className="mt-3.5 py-1"
        >
          <Text className="text-[14px] text-sub underline">{secondary.label}</Text>
        </Pressable>
      )}
    </View>
  );
}
