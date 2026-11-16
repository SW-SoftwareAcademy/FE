import { ClipboardList, Sailboat } from "lucide-react-native";
import { View } from "react-native";
import type { OpenItemKind } from "@/features/news/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export default function OpenItemKindLabel({ kind, label }: { kind: OpenItemKind; label: string }) {
  const color = kind === "survey" ? colors.navy : colors.coral;
  const Icon = kind === "survey" ? ClipboardList : Sailboat;

  return (
    <View className="flex-row items-center gap-1">
      <Icon size={14} color={color} />
      <Text className="font-medium text-[12px]" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}
