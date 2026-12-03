import { Children, isValidElement, type ReactNode } from "react";
import { Text as RNText, type TextProps } from "react-native";
import { translateText, useLanguageStore } from "@/shared/i18n";

// 글자 그대로 넘긴 한국어 문구는 지금 언어로 바꿔 보여 준다 (사전에 없으면 한국어 그대로).
// 숫자가 섞인 문장은 화면에서 t("{{n}}개", { n }) 처럼 넘긴다
const translateChildren = (children: ReactNode, language: string): ReactNode => {
  if (language === "ko") return children;
  if (typeof children === "string") return translateText(children);
  if (!Array.isArray(children)) return children;
  return Children.map(children, (child) =>
    typeof child === "string" ? translateText(child) : isValidElement(child) ? child : child,
  );
};

// 안드로이드는 글꼴 여백(font padding)을 글꼴 전체 높이(Noto Sans KR 은 2.86em)로 잡아 줄 간격이 웹의 두 배가 된다.
// 여백을 끄면 웹과 같은 높이(1.45em)로 맞는다
export const NO_FONT_PADDING = { includeFontPadding: false } as const;

export default function Text({
  className,
  children,
  accessibilityLabel,
  style,
  ...props
}: TextProps) {
  const language = useLanguageStore((state) => state.language);
  return (
    <RNText
      style={[NO_FONT_PADDING, style]}
      className={`font-regular text-ink ${className ?? ""}`}
      accessibilityLabel={
        accessibilityLabel && language !== "ko"
          ? translateText(accessibilityLabel)
          : accessibilityLabel
      }
      {...props}
    >
      {translateChildren(children, language)}
    </RNText>
  );
}
