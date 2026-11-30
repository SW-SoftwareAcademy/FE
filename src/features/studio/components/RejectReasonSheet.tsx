import { useState } from "react";
import { Pressable, View } from "react-native";
import { REJECT_REASON_LABEL } from "@/features/studio/constants";
import type { RejectReason } from "@/features/studio/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

interface RejectReasonSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (reason?: RejectReason) => void;
}

export default function RejectReasonSheet({ visible, onClose, onConfirm }: RejectReasonSheetProps) {
  const t = useT();
  const [reason, setReason] = useState<RejectReason | undefined>();

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">반려 사유를 골라 주세요</Text>
      <Text className="mt-1 text-[13px] text-sub">고르지 않아도 반려할 수 있어요</Text>
      <View className="mt-4">
        {(Object.keys(REJECT_REASON_LABEL) as RejectReason[]).map((key) => {
          const selected = reason === key;
          return (
            <Pressable
              key={key}
              onPress={() => setReason(selected ? undefined : key)}
              className="h-12 flex-row items-center gap-3"
              accessibilityRole="radio"
              accessibilityState={{ selected }}
            >
              <View
                className={`h-5 w-5 items-center justify-center rounded-full border ${selected ? "border-navy" : "border-line"}`}
              >
                {selected && <View className="h-2.5 w-2.5 rounded-full bg-navy" />}
              </View>
              <Text className="text-[15px]">{REJECT_REASON_LABEL[key]}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text className="mt-3 text-[12px] text-sub">
        {t("팬에게는 '이번엔 어려워요'로만 보여요")}
      </Text>
      <Button
        label="반려하기"
        className="mt-4"
        onPress={() => {
          onConfirm(reason);
          setReason(undefined);
        }}
      />
    </BottomSheet>
  );
}
