import { useState } from "react";
import { TextInput, View } from "react-native";
import {
  BUYER_NAME_MAX,
  buyerNameError,
  normalizeBuyerName,
} from "@/features/ticket/lib/buyerName";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import { inputClassName } from "@/shared/components/ui/FormField";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { fonts } from "@/shared/theme/colors";

interface BuyerNameSheetProps {
  visible: boolean;
  // 이 화면에서 앞서 적은 이름 (다시 결제할 때 채워 둔다)
  initialName: string;
  onClose: () => void;
  onConfirm: (name: string) => void;
}

// 카드 결제 직전 카드 명의자 이름 입력. 결제창(PG)에만 넘기고 저장하지 않는다
// 열 때마다 앞서 적은 이름으로 채우도록 부모가 열 때만 그린다
export default function BuyerNameSheet({
  visible,
  initialName,
  onClose,
  onConfirm,
}: BuyerNameSheetProps) {
  const t = useT();
  const [name, setName] = useState(initialName);
  const [touched, setTouched] = useState(false);
  const error = buyerNameError(name);

  const submit = () => {
    setTouched(true);
    if (error) return;
    onConfirm(normalizeBuyerName(name));
  };

  // 숫자만 넣는 등 이름이 아닌 입력은 적는 동안 바로 알려 주고 버튼을 막는다 (빈칸 안내는 누른 뒤에만)
  const typed = Boolean(normalizeBuyerName(name));
  const shownError = error && (touched || typed) ? t(error) : undefined;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">결제 카드 명의자 이름을 적어 주세요</Text>
      <Text className="mt-1 text-[13px] leading-[19px] text-sub">
        카드에 적힌 이름 그대로 적어 주세요 · 결제창에만 전달하고 저장하지 않아요
      </Text>
      <View className="mt-4 gap-1.5">
        <TextInput
          value={name}
          onChangeText={setName}
          onBlur={() => name && setTouched(true)}
          onSubmitEditing={submit}
          placeholder={t("예) Hong Gildong")}
          placeholderTextColor="#A29A83"
          maxLength={BUYER_NAME_MAX}
          autoCapitalize="words"
          autoCorrect={false}
          autoComplete="name"
          textContentType="name"
          returnKeyType="done"
          autoFocus
          className={inputClassName(shownError)}
          style={[NO_FONT_PADDING, { fontFamily: fonts.regular }]}
          accessibilityLabel={t("카드 명의자 이름")}
        />
        {shownError && <Text className="text-[12px] text-terra">{shownError}</Text>}
      </View>
      <Button
        label="이 이름으로 결제하기"
        className="mt-5"
        disabled={Boolean(error)}
        onPress={submit}
      />
    </BottomSheet>
  );
}
