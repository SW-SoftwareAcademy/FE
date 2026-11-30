import { CirclePause, ClipboardList, Sailboat } from "lucide-react-native";
import { View } from "react-native";
import type { Survey } from "@/features/survey/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const STATUS = {
  open: { Icon: ClipboardList, label: "수요조사", color: colors.navy },
  opened: { Icon: Sailboat, label: "공동제작으로 열렸어요", color: colors.coral },
  cancelled: { Icon: CirclePause, label: "진행하지 않아요", color: colors.sub },
} as const;

interface SurveyStatusLabelProps {
  survey: Survey;
  emphasizeDeadline?: boolean;
}

export default function SurveyStatusLabel({
  survey,
  emphasizeDeadline = false,
}: SurveyStatusLabelProps) {
  const t = useT();
  const { Icon, label, color } = STATUS[survey.status];
  const deadline =
    survey.status === "open"
      ? t("마감 {{date}} · D-{{dDay}}", { date: survey.deadlineDate, dDay: survey.dDay })
      : t("{{date}} 마감", { date: survey.deadlineDate });

  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-1.5">
        <Icon size={16} color={color} />
        <Text className="font-medium text-[13px]" style={{ color }}>
          {label}
        </Text>
      </View>
      <Text
        className={`text-[12px] ${emphasizeDeadline && survey.status === "open" ? "text-navy" : "text-sub"}`}
      >
        {deadline}
      </Text>
    </View>
  );
}
