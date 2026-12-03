import { Share2 } from "lucide-react-native";
import { Pressable } from "react-native";
import useShareProject from "@/features/coproduction/hooks/useShareProject";
import BackHeader from "@/shared/components/layout/BackHeader";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

export default function PaymentHeader({ title, projectId }: { title: string; projectId: string }) {
  const t = useT();
  const shareProject = useShareProject(projectId);
  return (
    <BackHeader
      title={title}
      right={
        <Pressable
          onPress={() => shareProject(t("JOGAKBO 공동제작 · {{title}}", { title }))}
          hitSlop={8}
          accessibilityLabel={t("공유")}
        >
          <Share2 size={22} color={colors.ink} />
        </Pressable>
      }
    />
  );
}
