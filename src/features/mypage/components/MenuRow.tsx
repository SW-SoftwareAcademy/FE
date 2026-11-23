import { ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface MenuRowProps {
  label: string;
  value?: string;
  muted?: boolean;
  onPress: () => void;
}

export function MenuRow({ label, value, muted, onPress }: MenuRowProps) {
  return (
    <Pressable onPress={onPress} className="h-[52px] flex-row items-center gap-3 px-5">
      <Text className={`flex-1 font-medium text-[15px] ${muted ? "text-sub" : "text-ink"}`}>
        {label}
      </Text>
      {value && (
        <Text className="shrink text-[13px] text-sub" numberOfLines={1}>
          {value}
        </Text>
      )}
      <ChevronRight size={16} color={colors.sub} />
    </Pressable>
  );
}

export function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <View className="h-2 bg-[#F5F3EE]" />
      <Text className="px-5 pb-1 pt-5 font-bold text-[12px] text-sub">{title}</Text>
      {children}
    </View>
  );
}
