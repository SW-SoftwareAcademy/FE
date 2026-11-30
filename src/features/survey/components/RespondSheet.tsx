import { useState } from "react";
import { View } from "react-native";
import QuantityStepper from "@/features/survey/components/QuantityStepper";
import { maxPerPersonLabel, NO_LIMIT } from "@/features/survey/lib/tier";
import type { Survey } from "@/features/survey/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

interface RespondSheetProps {
  visible: boolean;
  survey: Survey;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (quantity: number) => void;
}

export default function RespondSheet({
  visible,
  survey,
  submitting,
  onClose,
  onSubmit,
}: RespondSheetProps) {
  const t = useT();
  const [quantity, setQuantity] = useState(1);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">몇 개 원하세요?</Text>
      <View className="mt-5 flex-row items-center justify-between">
        <Text className="font-medium text-[15px]">수량</Text>
        <QuantityStepper
          value={quantity}
          max={survey.maxPerPerson ?? NO_LIMIT}
          onChange={setQuantity}
        />
      </View>
      <Text className="mt-2 text-[12px] text-sub">{maxPerPersonLabel(survey)}</Text>
      <View className="mt-6 flex-row items-center justify-between">
        <Text className="font-medium text-[15px]">도착 나라</Text>
        <Text className="text-[14px]">{survey.myCountryLabel}</Text>
      </View>
      <Text className="mt-6 text-[12px] leading-[18px] text-sub">
        {"응답은 결제가 아니에요\n마감 전까지 바꾸거나 취소할 수 있어요"}
      </Text>
      <Button
        label={t("응답하기 · {{n}}개", { n: quantity })}
        className="mb-8 mt-3"
        disabled={submitting}
        onPress={() => onSubmit(quantity)}
      />
    </BottomSheet>
  );
}
