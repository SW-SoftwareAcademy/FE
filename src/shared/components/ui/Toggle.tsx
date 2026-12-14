import { Pressable, View } from "react-native";
import { useT } from "@/shared/i18n";

interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel?: string;
}

export default function Toggle({ value, onChange, accessibilityLabel }: ToggleProps) {
  const t = useT();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel && t(accessibilityLabel)}
      className={`h-7 w-[42px] justify-center rounded-full px-[3px] ${value ? "bg-navy active:bg-navy-pressed" : "bg-line"}`}
    >
      <View
        className={`h-[22px] w-[22px] rounded-full bg-white ${value ? "self-end" : "self-start"}`}
      />
    </Pressable>
  );
}
