import { View } from "react-native";
import Text from "@/shared/components/ui/Text";

export type ImagePillKind = "survey" | "recruiting" | "paying" | "closed";

// 카드 사진 왼쪽 위 알약 표시: 수요조사인지 · 모집 중인 배인지 한눈에
const PILL: Record<ImagePillKind, { label: string; className: string }> = {
  survey: { label: "수요조사", className: "bg-navy" },
  recruiting: { label: "모집 중", className: "bg-coral" },
  paying: { label: "결제 진행 중", className: "bg-[#4F7A5A]" },
  closed: { label: "모집 마감", className: "bg-[#8F8A80]" },
};

export default function ImageStatusPill({ kind }: { kind: ImagePillKind }) {
  const pill = PILL[kind];
  return (
    <View className={`absolute left-2 top-2 rounded-full px-2.5 py-1 ${pill.className}`}>
      <Text className="font-bold text-[11px] leading-[14px] text-white">{pill.label}</Text>
    </View>
  );
}
