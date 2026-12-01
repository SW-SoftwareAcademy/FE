import type { ReactNode } from "react";
import { Pressable } from "react-native";
import Text from "@/shared/components/ui/Text";

type ButtonVariant = "filled" | "outline";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export default function Button({
  label,
  onPress,
  variant = "filled",
  icon,
  disabled = false,
  className = "",
}: ButtonProps) {
  const isFilled = variant === "filled";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`h-[52px] flex-row items-center justify-center gap-2 rounded-xl ${
        isFilled ? "bg-navy active:bg-navy-pressed" : "border border-navy bg-card"
      } ${disabled ? "opacity-40" : ""} ${className}`}
    >
      {icon}
      <Text className={`font-bold text-[16px] ${isFilled ? "text-white" : "text-navy"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
