import { X } from "lucide-react-native";
import { Pressable } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
}

export default function Chip({ label, selected = false, onPress, onRemove }: ChipProps) {
  const t = useT();
  if (onRemove) {
    return (
      <Pressable
        onPress={onRemove}
        className="h-8 flex-row items-center gap-1 rounded-full bg-tint px-4"
        accessibilityLabel={t("{{label}} 필터 해제", { label: t(label) })}
      >
        <Text className="font-medium text-[13px] text-sub">{label}</Text>
        <X size={14} color={colors.sub} />
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      className={`h-[34px] items-center justify-center rounded-full border px-3.5 ${
        selected ? "border-navy bg-navy active:bg-navy-pressed" : "border-line bg-card"
      }`}
    >
      <Text className={`text-[13px] ${selected ? "font-bold text-white" : "font-medium text-ink"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
