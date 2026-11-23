import { ChevronRight } from "lucide-react-native";
import type { FC } from "react";
import { Pressable, View } from "react-native";
import type { SvgProps } from "react-native-svg";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export type TodoTone = "navy" | "terra";

const TONE: Record<TodoTone, { bg: string; text: string }> = {
  navy: { bg: "bg-[#E6E8F1]", text: "text-navy" },
  terra: { bg: "bg-[#F6E7E4]", text: "text-terra" },
};

interface TodoCardProps {
  Icon: FC<SvgProps>;
  tone: TodoTone;
  tag: string;
  title: string;
  description: string;
  onPress?: () => void;
}

export default function TodoCard({ Icon, tone, tag, title, description, onPress }: TodoCardProps) {
  const { bg, text } = TONE[tone];

  return (
    <Pressable
      onPress={onPress}
      className="h-[98px] flex-row items-center rounded-[14px] border border-line bg-paper pl-4 pr-4"
      accessibilityRole="button"
      accessibilityLabel={`${tag}, ${title}`}
    >
      <View className={`h-10 w-10 items-center justify-center rounded-full ${bg}`}>
        <Icon width={20} height={20} color={colors.sub} />
      </View>
      <View className="ml-3 flex-1">
        <View className={`self-start rounded-md px-2 py-px ${bg}`}>
          <Text className={`font-medium text-[11px] ${text}`}>{tag}</Text>
        </View>
        <Text className="mt-1 font-medium text-[15px]" numberOfLines={1}>
          {title}
        </Text>
        <Text className="mt-0.5 text-[13px] text-sub" numberOfLines={1}>
          {description}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.ink} />
    </Pressable>
  );
}
