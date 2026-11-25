import { useState } from "react";
import { checkNickname } from "@/features/auth/api/signupApi";
import AuthInput, { SideButton } from "@/features/auth/components/AuthInput";
import { NICKNAME_MAX } from "@/features/auth/constants";
import { nicknameError, normalizeName } from "@/features/auth/lib/validators";
import { useToastStore } from "@/shared/stores/toastStore";

interface NicknameFieldProps {
  value: string;
  checked?: string;
  onChange: (value: string) => void;
  onChecked: (value: string) => void;
  artist?: boolean;
}

export default function NicknameField({
  value,
  checked,
  onChange,
  onChecked,
  artist = false,
}: NicknameFieldProps) {
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string>();
  const trimmed = normalizeName(value, artist);
  const confirmed = checked !== undefined && checked === trimmed;

  const check = async () => {
    const formatError = nicknameError(trimmed, artist);
    if (formatError) {
      setError(formatError);
      return;
    }
    setChecking(true);
    const result = await checkNickname(trimmed, artist);
    setChecking(false);
    if (result.status === "network") {
      useToastStore.getState().show("연결이 불안정해요. 잠시 후 다시 시도해 주세요");
      return;
    }
    if (result.status === "taken") {
      setError(artist ? "이미 쓰고 있는 활동명이에요" : "이미 사용 중이에요");
      return;
    }
    if (result.status === "invalid") {
      setError(result.message || "쓸 수 없는 이름이에요");
      return;
    }
    setError(undefined);
    onChecked(trimmed);
  };

  return (
    <AuthInput
      label={artist ? "활동명" : "닉네임"}
      value={value}
      onChangeText={(text) => {
        setError(undefined);
        onChange(text.slice(0, NICKNAME_MAX));
      }}
      placeholder={artist ? "팬들에게 보일 작가 이름" : "한글·영문·숫자 2~10자"}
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
