import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ARTIST_NOTIFICATION_LABEL,
  ARTIST_NOTIFICATIONS,
} from "@/features/artistAccount/api/artistAccountMock";
import { useArtistAccountStore } from "@/features/artistAccount/store/artistAccountStore";
import type { ArtistNotification } from "@/features/artistAccount/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";

const GROUPS: { key: ArtistNotification["group"]; label: string }[] = [
  { key: "today", label: "오늘" },
  { key: "week", label: "이번 주" },
];

export default function ArtistNotifications() {
  const readIds = useArtistAccountStore((state) => state.readNotificationIds);
  const markRead = useArtistAccountStore((state) => state.markRead);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="알림" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        {GROUPS.map((group) => (
          <View key={group.key}>
            <Text className="pb-2 pt-4 font-bold text-[13px] text-sub">{group.label}</Text>
            {ARTIST_NOTIFICATIONS.filter((item) => item.group === group.key).map((item) => {
              const unread = item.unread && !readIds.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    markRead(item.id);
                    router.push(`/artist/ship/${item.shipId}`);
                  }}
                  className="border-b border-line py-3"
                  accessibilityRole="button"
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-1.5">
                      {unread && <View className="h-1.5 w-1.5 rounded-full bg-coral" />}
                      <Text
                        className={`font-medium text-[12px] ${unread ? "text-navy" : "text-sub"}`}
                      >
                        {ARTIST_NOTIFICATION_LABEL[item.kind]}
                      </Text>
                    </View>
                    <Text className="text-[12px] text-sub">{item.timeLabel}</Text>
                  </View>
                  <Text className="mt-1 font-bold text-[15px]">{item.title}</Text>
                  <Text className="mt-0.5 text-[12px] text-sub">{item.body}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
