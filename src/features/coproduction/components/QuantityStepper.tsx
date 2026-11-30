import { Minus, Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

export default function QuantityStepper({ value, max, onChange }: QuantityStepperProps) {
  const t = useT();
  const canDecrease = value > 0;
  const canIncrease = value < max;

  return (
    <View className="h-10 w-[120px] flex-row items-center justify-between rounded-[10px] border border-line bg-card px-2.5">
      <Pressable
        onPress={() => canDecrease && onChange(value - 1)}
        disabled={!canDecrease}
        hitSlop={6}
        accessibilityLabel={t("수량 줄이기")}
      >
        <Minus size={18} color={canDecrease ? colors.ink : colors.line} />
      </Pressable>
      <Text className="font-bold text-[16px]">{value}</Text>
      <Pressable
        onPress={() => canIncrease && onChange(value + 1)}
        disabled={!canIncrease}
        hitSlop={6}
        accessibilityLabel={t("수량 늘리기")}
      >
        <Plus size={20} color={canIncrease ? colors.navy : colors.line} />
      </Pressable>
    </View>
  );
}
