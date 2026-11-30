import { useState } from "react";
import { Pressable, View } from "react-native";
import QuantityStepper from "@/features/survey/components/QuantityStepper";
import { maxPerPersonLabel, NO_LIMIT } from "@/features/survey/lib/tier";
import type { Survey } from "@/features/survey/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

interface ChangeResponseSheetProps {
  visible: boolean;
  survey: Survey;
  currentQuantity: number;
  submitting: boolean;
  onClose: () => void;
  onChange: (quantity: number) => void;
  onCancelResponse: () => void;
}

export default function ChangeResponseSheet({
  visible,
  survey,
  currentQuantity,
  submitting,
  onClose,
  onChange,
  onCancelResponse,
}: ChangeResponseSheetProps) {
  const t = useT();
  const [quantity, setQuantity] = useState(currentQuantity);
  const unchanged = quantity === currentQuantity;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">응답 바꾸기</Text>
      <View className="mt-5 flex-row items-center justify-between">
        <Text className="font-medium text-[15px]">수량</Text>
        <QuantityStepper
          value={quantity}
          max={survey.maxPerPerson ?? NO_LIMIT}
          onChange={setQuantity}
        />
      </View>
      <Text className="mt-2 text-[12px] text-sub">
        {t("지금 응답 {{n}}개 · {{limit}}", {
          n: currentQuantity,
          limit: maxPerPersonLabel(survey),
        })}
      </Text>
      <Button
        label={unchanged ? "바꿀 수량을 골라 주세요" : t("{{n}}개로 바꾸기", { n: quantity })}
        className="mt-6"
        disabled={unchanged || submitting}
        onPress={() => onChange(quantity)}
      />
      <Pressable
        onPress={onCancelResponse}
        disabled={submitting}
        className="mb-6 mt-5 items-center"
        hitSlop={8}
      >
        <Text className="text-[14px] text-sub underline">응답 취소</Text>
      </Pressable>
    </BottomSheet>
  );
}
