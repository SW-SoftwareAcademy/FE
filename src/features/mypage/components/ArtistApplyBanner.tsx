import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import type { ArtistApplyStatus } from "@/features/artistApply/store/artistApplyStore";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const formatMonthDay = (date: Date) => `${date.getMonth() + 1}월 ${date.getDate()}일`;

const COPY = {
  none: {
    title: "작가로 활동하고 싶나요?",
    body: "포트폴리오를 제출하면 승인 뒤 공동제작을 열 수 있어요",
    href: "/artist-apply",
  },
  approved: {
    title: "인증 작가가 되었어요",
    body: "작가 모드에서 공동제작을 열 수 있어요",
    href: "/artist-apply/result",
  },
  rejected: {
    title: "작가 신청이 반려됐어요",
    body: "이유를 확인하고 다시 신청할 수 있어요",
    href: "/artist-apply/result",
  },
} as const;

interface ArtistApplyBannerProps {
  status: ArtistApplyStatus;
  appliedAt?: Date;
}

export default function ArtistApplyBanner({ status, appliedAt }: ArtistApplyBannerProps) {
  if (status === "pending") {
    return (
      <View className="rounded-[14px] border border-line bg-card px-3 py-3">
        <Text className="font-bold text-[15px]">작가 신청을 심사하고 있어요</Text>
        <Text className="mt-1 text-[12px]">
          {appliedAt ? `${formatMonthDay(appliedAt)} 신청 · ` : ""}결과는 알림으로 알려 드려요
        </Text>
      </View>
    );
  }

  const copy = COPY[status];

  return (
    <Pressable
      onPress={() => router.push(copy.href)}
      className="flex-row items-center rounded-[14px] border border-line bg-card px-3 py-3"
    >
      <View className="flex-1">
        <Text className="font-bold text-[15px]">{copy.title}</Text>
        <Text className="mt-1 text-[12px]">{copy.body}</Text>
      </View>
      <ChevronRight size={16} color={colors.sub} />
    </Pressable>
  );
}
