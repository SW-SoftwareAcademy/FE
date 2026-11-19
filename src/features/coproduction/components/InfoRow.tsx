import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface InfoRowProps {
  label: string;
  summary: string;
  children?: ReactNode;
}

export default function InfoRow({ label, summary, children }: InfoRowProps) {
  const [open, setOpen] = useState(false);
  const expandable = children !== undefined;
  const Chevron = open ? ChevronDown : ChevronUp;

  return (
    <View>
      <Pressable
        onPress={expandable ? () => setOpen((prev) => !prev) : undefined}
        className="h-[57px] flex-row items-center justify-between"
        accessibilityState={expandable ? { expanded: open } : undefined}
      >
        <Text className="font-bold text-[15px]">{label}</Text>
        <View className="flex-row items-center gap-1">
          <Text className="text-[13px] text-sub">{summary}</Text>
          {expandable && <Chevron size={16} color={colors.sub} />}
        </View>
      </Pressable>
      {expandable && open && <View className="pb-4 pl-4">{children}</View>}
    </View>
  );
}
