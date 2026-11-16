import { Pressable, View } from "react-native";
import type { ProfileTab } from "@/features/artistProfile/types";
import Text from "@/shared/components/ui/Text";

const TABS: { key: ProfileTab; label: string }[] = [
  { key: "posts", label: "게시물" },
  { key: "ships", label: "나룻배" },
  { key: "reviews", label: "탑승 후기" },
  { key: "about", label: "프로필" },
];

interface ProfileTabsProps {
  value: ProfileTab;
  onChange: (tab: ProfileTab) => void;
}

export default function ProfileTabs({ value, onChange }: ProfileTabsProps) {
  return (
    <View className="mt-[31px] bg-paper">
      <View className="flex-row pt-2.5">
        {TABS.map((tab) => {
          const active = tab.key === value;

          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              className="flex-1 items-center"
            >
              <Text
                className={`text-[16px] leading-[19px] ${active ? "font-bold" : "font-medium text-sub"}`}
              >
                {tab.label}
              </Text>
              <View className={`mt-[13px] h-1 w-[45px] ${active ? "bg-ink" : "bg-transparent"}`} />
            </Pressable>
          );
        })}
      </View>
      <View className="-mt-1 h-1 bg-line" style={{ zIndex: -1 }} />
    </View>
  );
}
