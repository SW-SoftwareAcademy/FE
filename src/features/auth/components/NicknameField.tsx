import { useState } from "react";
import { checkNickname } from "@/features/auth/api/authApi";
import AuthInput, { SideButton } from "@/features/auth/components/AuthInput";
import { NICKNAME_MAX } from "@/features/auth/constants";
import { nicknameError } from "@/features/auth/lib/validators";
import { useToastStore } from "@/shared/stores/toastStore";

interface NicknameFieldProps {
  value: string;
  checked?: string;
  onChange: (value: string) => void;
  onChecked: (value: string) => void;
}

export default function NicknameField({ value, checked, onChange, onChecked }: NicknameFieldProps) {
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string>();
  const trimmed = value.trim();
  const confirmed = checked !== undefined && checked === trimmed;

  const check = async () => {
    const formatError = nicknameError(trimmed);
    if (formatError) {
      setError(formatError);
      return;
    }
    setChecking(true);
    const result = await checkNickname(trimmed);
    setChecking(false);
    if (result === "network") {
      useToastStore.getState().show("연결이 불안정해요. 잠시 후 다시 시도해 주세요");
      return;
    }
    if (result === "taken") {
      setError("이미 사용 중이에요");
      return;
    }
    setError(undefined);
    onChecked(trimmed);
  };

  return (
    <AuthInput
      label="닉네임"
      value={value}
      onChangeText={(text) => {
        setError(undefined);
        onChange(text.slice(0, NICKNAME_MAX));
      }}
      placeholder="한글·영문·숫자 2~10자"
      status={confirmed ? "success" : error ? "error" : undefined}
      message={
        confirmed
          ? "사용할 수 있어요"
          : (error ?? (trimmed ? "중복 확인을 눌러 주세요" : undefined))
      }
      action={
        <SideButton
          label={confirmed ? "확인 완료" : checking ? "확인 중" : "중복 확인"}
          onPress={check}
          disabled={!trimmed || checking}
          done={confirmed}
        />
      }
    />
  );
}
