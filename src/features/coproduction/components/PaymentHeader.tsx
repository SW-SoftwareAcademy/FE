import { Share2 } from "lucide-react-native";
import { Pressable } from "react-native";
import BackHeader from "@/shared/components/layout/BackHeader";
import { shareMessage } from "@/shared/lib/share";
import { colors } from "@/shared/theme/colors";

export default function PaymentHeader({ title }: { title: string }) {
  return (
    <BackHeader
      title={title}
      right={
        <Pressable
          onPress={() => shareMessage(`JOGAKBO 공동제작 · ${title}`)}
          hitSlop={8}
          accessibilityLabel="공유"
        >
          <Share2 size={22} color={colors.ink} />
        </Pressable>
      }
    />
  );
}
