import { Check, MinusCircle } from "lucide-react-native";
import { View } from "react-native";
import Text from "@/shared/components/ui/Text";

const POSITIVE = { bg: "#E4EEE6", text: "#4F7A5A" };
const NEUTRAL = { bg: "#EDE6D8", text: "#6E675D" };

export default function StatusChip({ label, positive }: { label: string; positive: boolean }) {
  const tone = positive ? POSITIVE : NEUTRAL;
  const Icon = positive ? Check : MinusCircle;

  return (
    <View
      className="flex-row items-center gap-1 self-start rounded-md px-2 py-1"
      style={{ backgroundColor: tone.bg }}
    >
      <Icon size={12} color={tone.text} />
      <Text className="font-bold text-[12px]" style={{ color: tone.text }}>
        {label}
      </Text>
    </View>
  );
}
