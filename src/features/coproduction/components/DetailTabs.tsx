import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";

export type DetailTab = "story" | "reviews" | "inquiries";

const TABS: { key: DetailTab; label: string }[] = [
  { key: "story", label: "K-Story" },
  { key: "reviews", label: "탑승 후기" },
  { key: "inquiries", label: "문의" },
];

export default function DetailTabs({
  value,
  onChange,
}: {
  value: DetailTab;
  onChange: (tab: DetailTab) => void;
}) {
  return (
    <View>
      <View className="flex-row pt-2.5">
        {TABS.map((tab) => {
          const active = tab.key === value;

          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              className="flex-1 items-center"
            >
              <View>
                <Text
                  className={`text-[16px] leading-[19px] ${active ? "font-bold" : "font-medium text-sub"}`}
                >
                  {tab.label}
                </Text>
                <View className={`mt-[13px] h-1 ${active ? "bg-ink" : "bg-transparent"}`} />
              </View>
            </Pressable>
          );
        })}
      </View>
      <View className="-mt-1 h-1 bg-line" style={{ zIndex: -1 }} />
    </View>
  );
}
