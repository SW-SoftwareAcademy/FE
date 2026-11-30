import { Minus, Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface QuantityStepperProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}

function StepButton({
  disabled,
  onPress,
  label,
  children,
}: {
  disabled: boolean;
  onPress: () => void;
  label: string;
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={t(label)}
      className={`h-10 w-10 items-center justify-center rounded-full border border-line bg-card ${disabled ? "opacity-40" : ""}`}
    >
      {children}
    </Pressable>
  );
}

export default function QuantityStepper({ value, min = 1, max, onChange }: QuantityStepperProps) {
  return (
    <View className="flex-row items-center gap-4">
      <StepButton disabled={value <= min} onPress={() => onChange(value - 1)} label="수량 줄이기">
        <Minus size={20} color={colors.ink} />
      </StepButton>
      <Text className="w-6 text-center font-bold text-[18px]">{value}</Text>
      <StepButton disabled={value >= max} onPress={() => onChange(value + 1)} label="수량 늘리기">
        <Plus size={20} color={colors.ink} />
      </StepButton>
    </View>
  );
}
