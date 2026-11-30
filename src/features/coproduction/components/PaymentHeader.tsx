import { Share2 } from "lucide-react-native";
import { Pressable } from "react-native";
import BackHeader from "@/shared/components/layout/BackHeader";
import { shareMessage } from "@/shared/lib/share";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

export default function PaymentHeader({ title }: { title: string }) {
  const t = useT();
  return (
    <BackHeader
      title={title}
      right={
        <Pressable
          onPress={() => shareMessage(t("JOGAKBO 공동제작 · {{title}}", { title }))}
          hitSlop={8}
          accessibilityLabel={t("공유")}
        >
          <Share2 size={22} color={colors.ink} />
        </Pressable>
      }
    />
  );
}
