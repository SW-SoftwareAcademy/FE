import { ActivityIndicator, Pressable } from "react-native";
import Text from "@/shared/components/ui/Text";

interface PrimaryActionProps {
  label: string;
  onPress: () => void;
  enabled: boolean;
  loading?: boolean;
  className?: string;
}

export default function PrimaryAction({
  label,
  onPress,
  enabled,
  loading = false,
  className = "",
}: PrimaryActionProps) {
  const active = enabled && !loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={!active}
      className={`h-[52px] flex-row items-center justify-center gap-2 rounded-xl ${
        enabled ? "bg-navy active:bg-navy-pressed" : "bg-tint"
      } ${className}`}
    >
      {loading && <ActivityIndicator color="#FFFFFF" />}
      <Text className={`font-bold text-[16px] ${enabled ? "text-white" : "text-[#A29A83]"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
