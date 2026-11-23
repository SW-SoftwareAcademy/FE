import { Check } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

interface ApplyCheckboxProps {
  checked: boolean;
  onPress: () => void;
  children: ReactNode;
  className?: string;
}

export default function ApplyCheckbox({
  checked,
  onPress,
  children,
  className = "",
}: ApplyCheckboxProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-start gap-2.5 ${className}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
    >
      <View
        className={`mt-px h-[22px] w-[22px] items-center justify-center rounded-[5px] ${
          checked ? "bg-navy" : "border border-sub"
        }`}
      >
        {checked && <Check size={15} color="#FFFFFF" strokeWidth={3} />}
      </View>
      <View className="flex-1">{children}</View>
    </Pressable>
  );
}
