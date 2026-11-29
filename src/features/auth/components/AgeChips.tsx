import { View } from "react-native";
import { AGE_GROUPS, type AgeGroup } from "@/features/auth/constants";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";

interface AgeChipsProps {
  value?: AgeGroup;
  onChange: (value: AgeGroup) => void;
  // 가입 화면에만 나이 제한 안내 (프로필 편집에는 없음)
  hint?: boolean;
}

export default function AgeChips({ value, onChange, hint = true }: AgeChipsProps) {
  return (
    <View>
      <Text className="mb-2 font-medium text-[13px] text-[#4D4D4D]">연령대</Text>
      <View className="flex-row flex-wrap gap-2">
        {AGE_GROUPS.map((group) => (
          <Chip
            key={group}
            label={group}
            selected={group === value}
            onPress={() => onChange(group)}
          />
        ))}
      </View>
      {hint && <Text className="mt-1.5 text-[12px] text-sub">만 14세 미만은 가입할 수 없어요</Text>}
    </View>
  );
}
