import { useState } from "react";
import { Pressable, type TextProps, View } from "react-native";
import Text from "@/shared/components/ui/Text";

// 기계 번역 표시 + 원문 보기 / 번역 보기 전환
export function TranslationNote({
  showingOriginal,
  onToggle,
  className,
}: {
  showingOriginal: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <View className={`mt-1.5 flex-row items-center gap-1.5 ${className ?? ""}`}>
      <Text className="text-[12px] text-muted">기계 번역</Text>
      <Text className="text-[12px] text-muted">·</Text>
      <Pressable onPress={onToggle} hitSlop={8} accessibilityRole="button">
        <Text className="text-[12px] text-sub underline">
          {showingOriginal ? "번역 보기" : "원문 보기"}
        </Text>
      </Pressable>
    </View>
  );
}

// 글을 직접 나눠 그리는 화면용: 지금 보여 줄 글과 전환 상태
export const useTranslationToggle = (text: string, original?: string) => {
  const [showingOriginal, setShowingOriginal] = useState(false);
  const canToggle = Boolean(original) && original !== text;

  return {
    value: canToggle && showingOriginal ? (original as string) : text,
    canToggle,
    showingOriginal: canToggle && showingOriginal,
    toggle: () => setShowingOriginal((prev) => !prev),
  };
};

interface TranslatedTextProps extends TextProps {
  text: string;
  // 기계 번역됐을 때만 들어오는 원문
  original?: string;
  noteClassName?: string;
}

// 작성 글(이야기 · 소개 · 게시물 · 문의 등): 번역문을 보여 주고 원문 보기를 붙인다
export default function TranslatedText({
  text,
  original,
  noteClassName,
  ...props
}: TranslatedTextProps) {
  const { value, canToggle, showingOriginal, toggle } = useTranslationToggle(text, original);

  if (!canToggle) return <Text {...props}>{text}</Text>;

  return (
    <View>
      <Text {...props}>{value}</Text>
      <TranslationNote
        showingOriginal={showingOriginal}
        onToggle={toggle}
        className={noteClassName}
      />
    </View>
  );
}
