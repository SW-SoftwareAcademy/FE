import { Text as RNText, type TextProps } from "react-native";

export default function Text({ className, ...props }: TextProps) {
  return <RNText className={`font-regular text-ink ${className ?? ""}`} {...props} />;
}
