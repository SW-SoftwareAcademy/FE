import type { ReactNode } from "react";
import { type LayoutChangeEvent, TextInput, View } from "react-native";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { colors, fonts } from "@/shared/theme/colors";

interface FormSectionProps {
  title: string;
  required?: boolean;
  badge?: string;
  note?: string;
  hint?: string | string[];
  error?: string;
  onLayout?: (event: LayoutChangeEvent) => void;
  children: ReactNode;
}

export function FormSection({
  title,
  required = true,
  badge,
  note,
  hint,
  error,
  onLayout,
  children,
}: FormSectionProps) {
  const hints = hint === undefined ? [] : Array.isArray(hint) ? hint : [hint];

  return (
    <View className="mt-6" onLayout={onLayout}>
      <View className="flex-row flex-wrap items-center gap-x-1.5">
        <Text className="font-bold text-[15px]">{title}</Text>
        {required && <Text className="text-[12px] text-sub">필수</Text>}
        {note && <Text className="text-[12px] text-sub">{note}</Text>}
        {badge && <Text className="font-medium text-[12px] text-navy">{badge}</Text>}
      </View>
      <View className="mt-2.5">{children}</View>
      {error && <Text className="mt-1.5 text-[12px] text-terra">{error}</Text>}
      {hints.map((line) => (
        <Text key={line} className="mt-1.5 text-[12px] leading-[18px] text-sub">
          {line}
        </Text>
      ))}
    </View>
  );
}

interface FormInputProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  numeric?: boolean;
  multiline?: boolean;
  error?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

export function FormInput({
  value,
  onChangeText,
  placeholder,
  prefix,
  suffix,
  numeric = false,
  multiline = false,
  error = false,
  className = "",
  accessibilityLabel,
}: FormInputProps) {
  const t = useT();
  return (
    <View
      className={`flex-row rounded-xl border bg-card px-4 ${multiline ? "min-h-[72px] items-start py-3" : "h-12 items-center"} ${error ? "border-terra" : "border-line"} ${className}`}
    >
      {prefix && value.length > 0 && <Text className="text-[15px]">{prefix}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ? t(placeholder) : undefined}
        placeholderTextColor={colors.sub}
        keyboardType={numeric ? "number-pad" : "default"}
        multiline={multiline}
        accessibilityLabel={accessibilityLabel && t(accessibilityLabel)}
        className={`flex-1 text-ink ${multiline ? "text-[14px] leading-[21px]" : "text-[15px]"}`}
        style={[
          NO_FONT_PADDING,
          {
            fontFamily: fonts.regular,
            paddingVertical: 0,
            minWidth: 0,
            textAlignVertical: multiline ? "top" : "center",
          },
        ]}
      />
      {suffix && <Text className="text-[13px] text-sub">{suffix}</Text>}
    </View>
  );
}
