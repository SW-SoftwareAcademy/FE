import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface TopTabsProps<T extends string> {
  tabs: readonly { key: T; label: string }[];
  activeKey: T;
  onChange: (key: T) => void;
}

export default function TopTabs<T extends string>({ tabs, activeKey, onChange }: TopTabsProps<T>) {
  return (
    <View className="bg-paper">
      <View className="flex-row gap-10 px-5">
        {tabs.map((tab) => {
          const active = tab.key === activeKey;

          return (
            <Pressable key={tab.key} onPress={() => onChange(tab.key)} className="pt-2.5">
              <Text
                className={`text-[16px] ${active ? "font-bold text-ink" : "font-medium text-sub"}`}
              >
                {tab.label}
              </Text>
              <View className={`mt-3 h-1 ${active ? "bg-ink" : "bg-transparent"}`} />
            </Pressable>
          );
        })}
      </View>
      <View className="-mt-1 h-1 bg-line" style={{ zIndex: -1 }} />
    </View>
  );
}
