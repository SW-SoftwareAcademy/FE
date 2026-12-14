import { Check } from "lucide-react-native";
import { Pressable, View } from "react-native";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface ModeSwitchSheetProps {
  visible: boolean;
  paymentWaitingCount: number;
  onClose: () => void;
  onSelectFan: () => void;
}

function ModeRow({
  title,
  description,
  selected,
  onPress,
}: {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useT();
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center rounded-[14px] px-4 py-4 ${selected ? "bg-tint" : ""}`}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={t(title)}
    >
      <View className="flex-1">
        <Text className="font-bold text-[16px]">{title}</Text>
        <Text className="mt-0.5 text-[13px] text-sub">{description}</Text>
      </View>
      {selected && <Check size={20} color={colors.navy} />}
    </Pressable>
  );
}

export default function ModeSwitchSheet({
  visible,
  paymentWaitingCount,
  onClose,
  onSelectFan,
}: ModeSwitchSheetProps) {
  const t = useT();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">어떤 모드로 볼까요</Text>
      <View className="mt-4 gap-1">
        <ModeRow
          title="작가 모드"
          description="공방 · 조각비책 · 내 작가 페이지"
          selected
          onPress={onClose}
        />
        <ModeRow
          title="구매자 모드"
          description={`${t("공동제작 둘러보기 · 내 뱃표")}${paymentWaitingCount > 0 ? t(" · 결제 대기 {{n}}", { n: paymentWaitingCount }) : ""}`}
          selected={false}
          onPress={onSelectFan}
        />
      </View>
    </BottomSheet>
  );
}
