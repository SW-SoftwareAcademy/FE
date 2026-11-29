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

export default function Text({ className, children, accessibilityLabel, ...props }: TextProps) {
  const language = useLanguageStore((state) => state.language);
  return (
    <RNText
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
