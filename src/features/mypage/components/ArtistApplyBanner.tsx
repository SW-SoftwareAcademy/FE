import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import type { ArtistApplyStatus } from "@/features/artistApply/store/artistApplyStore";
import Text from "@/shared/components/ui/Text";
import { tr } from "@/shared/i18n";
import { colors } from "@/shared/theme/colors";

const formatMonthDay = (date: Date) =>
  tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() });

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

// 작가로 가입했지만 신청서를 아직 안 보낸 계정
const NOT_SUBMITTED = {
  title: "작가 신청을 마무리해 주세요",
  body: "SNS나 포트폴리오를 보내면 심사 뒤 공동제작을 열 수 있어요",
  href: "/artist-apply",
} as const;

function StatusChip({ label }: { label: string }) {
  return (
    <View className="mr-1.5 rounded-full bg-tint px-2 py-0.5">
      <Text className="font-bold text-[11px] text-sub">{label}</Text>
    </View>
  );
}

interface ArtistApplyBannerProps {
  status: ArtistApplyStatus;
  appliedAt?: Date;
  // 작가 계정이면 신청 상태(미신청·심사 중)를 함께 보여준다
  artistAccount?: boolean;
  // 승인 취소(REVOKED): 다시 신청할 수 없다
  revoked?: boolean;
}

const REVOKED = {
  title: "작가 승인이 취소됐어요",
  body: "다시 신청할 수 없어요 · 자세히 보기",
  href: "/artist-apply/result",
} as const;

export default function ArtistApplyBanner({
  status,
  appliedAt,
  artistAccount,
  revoked = false,
}: ArtistApplyBannerProps) {
  if (status === "pending") {
    return (
      <View className="rounded-[14px] border border-line bg-card px-3 py-3">
        <View className="flex-row items-center">
          <StatusChip label="심사 중" />
          <Text className="font-bold text-[15px]">작가 신청을 심사하고 있어요</Text>
        </View>
        <Text className="mt-1 text-[12px]">
          {appliedAt
            ? tr("{{date}} 신청 · 결과는 알림으로 알려 드려요", { date: formatMonthDay(appliedAt) })
            : "결과는 알림으로 알려 드려요"}
        </Text>
      </View>
    );
  }

  const notSubmitted = artistAccount && status === "none";
  const copy = revoked ? REVOKED : notSubmitted ? NOT_SUBMITTED : COPY[status];

  return (
    <Pressable
      onPress={() => router.push(copy.href)}
      className="flex-row items-center rounded-[14px] border border-line bg-card px-3 py-3"
    >
      <View className="flex-1">
        <View className="flex-row items-center">
          {notSubmitted && <StatusChip label="미신청" />}
          <Text className="font-bold text-[15px]">{copy.title}</Text>
        </View>
        <Text className="mt-1 text-[12px]">{copy.body}</Text>
      </View>
      <ChevronRight size={16} color={colors.sub} />
    </Pressable>
  );
}
