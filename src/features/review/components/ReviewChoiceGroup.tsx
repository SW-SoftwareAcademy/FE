import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface ReviewChoiceGroupProps {
  label: string;
  question: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  // 작성 완료 후기를 보여줄 때는 고를 수 없다
  disabled?: boolean;
}

export default function ReviewChoiceGroup({
  label,
  question,
  options,
  value,
  onChange,
  disabled = false,
}: ReviewChoiceGroupProps) {
  return (
    <View>
      <View className="flex-row items-center gap-2">
        <Text className="font-bold text-[15px]">{label}</Text>
        <Text className="text-[13px] text-sub">{question}</Text>
      </View>
      <View className="mt-2.5 flex-row gap-2">
        {options.map((option) => {
          const selected = option === value;

          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              disabled={disabled}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              className={`h-11 flex-1 items-center justify-center rounded-[10px] border ${
                selected ? "border-navy bg-navy active:bg-navy-pressed" : "border-line bg-card"
              }`}
            >
              <Text className={`text-[14px] ${selected ? "font-bold text-white" : "text-ink"}`}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
