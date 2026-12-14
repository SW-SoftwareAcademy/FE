import { useT } from "@/shared/i18n";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface StepHeaderProps {
  title: string;
  step: number;
  total: number;
  onBack: () => void;
}

export default function StepHeader({ title, step, total, onBack }: StepHeaderProps) {
  const t = useT();
  return (
    <View>
      <View className="h-14 flex-row items-center justify-between px-5">
        <Pressable
          onPress={onBack}
          className="h-8 w-8 items-center justify-center rounded-lg border border-line bg-card"
          accessibilityLabel={t("뒤로 가기")}
        >
          <ChevronLeft size={20} color={colors.ink} />
        </Pressable>
        <Text className="font-bold text-[20px]">{title}</Text>
        <Text className="w-14 text-right text-[12px] text-sub">
          {t("{{step}} / {{total}} 단계", { step, total })}
        </Text>
      </View>
      <View className="mx-5 h-1 rounded-full bg-line">
        <View className="h-1 rounded-full bg-navy" style={{ width: `${(step / total) * 100}%` }} />
      </View>
    </View>
  );
}
