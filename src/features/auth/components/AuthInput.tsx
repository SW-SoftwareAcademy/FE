import { Check, Eye, EyeOff, TriangleAlert } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { Pressable, TextInput, type TextInputProps, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { colors, fonts } from "@/shared/theme/colors";

export const POSITIVE = "#4F7A5A";
const POSITIVE_BORDER = "#7FB2A0";
const PLACEHOLDER = "#A8A8A8";

export type FieldStatus = "error" | "success" | undefined;

interface AuthInputProps extends Pick<
  TextInputProps,
  "value" | "onChangeText" | "onBlur" | "placeholder" | "keyboardType" | "autoComplete"
> {
  label?: string;
  status?: FieldStatus;
  message?: ReactNode;
  secure?: boolean;
  editable?: boolean;
  right?: ReactNode;
  action?: ReactNode;
}

export function FieldMessage({ status, children }: { status: FieldStatus; children: ReactNode }) {
  if (status === "error") {
    return (
      <View className="mt-1.5 flex-row items-center gap-1">
        <TriangleAlert size={13} color={colors.terra} fill={colors.terra} stroke="#FFFFFF" />
        <Text className="font-bold text-[12px] text-terra">{children}</Text>
      </View>
    );
  }
  if (status === "success") {
    return (
      <View className="mt-1.5 flex-row items-center gap-1">
        <Check size={13} color={colors.ink} />
        <Text className="text-[12px]">{children}</Text>
      </View>
    );
  }
  return <Text className="mt-1.5 text-[12px] text-sub">{children}</Text>;
}

export default function AuthInput({
  label,
  status,
  message,
  secure = false,
  editable = true,
  right,
  action,
  ...inputProps
}: AuthInputProps) {
  const [visible, setVisible] = useState(false);
  const t = useT();
  const borderColor =
    status === "error" ? colors.terra : status === "success" ? POSITIVE_BORDER : "#E5E5E5";

  return (
    <View>
      {label && <Text className="mb-2 font-medium text-[13px] text-[#4D4D4D]">{label}</Text>}
      <View className="flex-row gap-2">
        <View
          className={`h-[52px] flex-1 flex-row items-center gap-2 rounded-[10px] border pl-4 pr-3.5 ${
            editable ? "bg-card" : "bg-[#F3F3F3]"
          }`}
          style={{ borderColor: editable ? borderColor : "#F3F3F3" }}
        >
          <TextInput
            {...inputProps}
            placeholder={inputProps.placeholder ? t(inputProps.placeholder) : undefined}
            editable={editable}
            secureTextEntry={secure && !visible}
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor={PLACEHOLDER}
            className={`flex-1 text-[15px] ${editable ? "text-ink" : "text-sub"}`}
            style={{ fontFamily: fonts.regular }}
          />
          {right}
          {secure && (
            <Pressable
              onPress={() => setVisible((prev) => !prev)}
              hitSlop={8}
              accessibilityLabel={t(visible ? "비밀번호 숨기기" : "비밀번호 보기")}
            >
              {visible ? (
                <Eye size={20} color={colors.sub} />
              ) : (
                <EyeOff size={20} color={colors.sub} />
              )}
            </Pressable>
          )}
          {status === "success" && editable && <Check size={18} color={colors.ink} />}
        </View>
        {action}
      </View>
      {message && <FieldMessage status={status}>{message}</FieldMessage>}
    </View>
  );
}

export function SideButton({
  label,
  onPress,
  disabled,
  done,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  done?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || done}
      className={`h-[52px] w-[88px] items-center justify-center rounded-[10px] ${
        done
          ? "bg-[#F3F3F3]"
          : disabled
            ? "border border-line bg-card"
            : "border border-navy bg-card"
      }`}
    >
      <Text className={`font-bold text-[14px] ${done || disabled ? "text-sub" : "text-navy"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
