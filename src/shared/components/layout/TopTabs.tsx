import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface TopTabsProps<T extends string> {
  tabs: readonly { key: T; label: string; badge?: number }[];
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
              <View className="flex-row items-center gap-1">
                <Text
                  className={`text-[16px] ${active ? "font-bold text-ink" : "font-medium text-sub"}`}
                >
                  {tab.label}
                </Text>
                {(tab.badge ?? 0) > 0 && (
                  <View className="h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terra px-1">
                    <Text className="font-bold text-[11px] leading-[14px] text-white">
                      {tab.badge}
                    </Text>
                  </View>
                )}
              </View>
              <View className={`mt-3 h-1 ${active ? "bg-ink" : "bg-transparent"}`} />
            </Pressable>
          );
        })}
      </View>
      <View className="-mt-1 h-1 bg-line" style={{ zIndex: -1 }} />
    </View>
  );
}
