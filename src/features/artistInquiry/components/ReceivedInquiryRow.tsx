import { ChevronRight, Lock } from "lucide-react-native";
import { Pressable, View } from "react-native";
import InquiryStatusPill from "@/features/artistInquiry/components/InquiryStatusPill";
import type { ReceivedInquiry } from "@/features/artistInquiry/lib/receivedInquiry";
import Text from "@/shared/components/ui/Text";
import useRelativeTime from "@/shared/hooks/useRelativeTime";
import { colors } from "@/shared/theme/colors";

export default function ReceivedInquiryRow({
  inquiry,
  onPress,
}: {
  inquiry: ReceivedInquiry;
  onPress: () => void;
}) {
  const relativeTime = useRelativeTime();
  const timeLabel = relativeTime(inquiry.createdAt);
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3 py-4 active:opacity-70"
      accessibilityRole="button"
    >
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <InquiryStatusPill answered={inquiry.answered} />
          <Text className="flex-1 text-[12px] text-sub" numberOfLines={1}>
            {inquiry.projectTitle}
          </Text>
        </View>
        <View className="mt-2.5 flex-row items-center gap-1.5">
          {inquiry.secret && <Lock size={14} color={colors.sub} />}
          <Text className="flex-1 font-bold text-[15px]" numberOfLines={1}>
            {inquiry.preview}
          </Text>
        </View>
        <Text className="mt-1 text-[12px] text-sub" numberOfLines={1}>
          {inquiry.nickname}
          {timeLabel ? ` · ${timeLabel}` : ""}
        </Text>
      </View>
      <ChevronRight size={16} color={colors.sub} />
    </Pressable>
  );
}
