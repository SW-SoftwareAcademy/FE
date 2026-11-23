import { router, useLocalSearchParams } from "expo-router";
import { Bell } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type AppNotification, NOTIFICATIONS } from "@/features/notification/api/notificationMock";
import { useNotificationListStore } from "@/features/notification/store/notificationListStore";
import GuestPrompt from "@/features/auth/components/GuestPrompt";
import BackHeader from "@/shared/components/layout/BackHeader";
import { useSessionStore } from "@/shared/stores/sessionStore";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const SECTIONS = [
  { key: "today", label: "오늘" },
  { key: "week", label: "이번 주" },
] as const;

function NotificationRow({ item, unread }: { item: AppNotification; unread: boolean }) {
  const markRead = useNotificationListStore((state) => state.markRead);

  return (
    <Pressable
      onPress={() => {
        markRead(item.id);
        router.push(item.href);
      }}
      className="border-b border-line py-3"
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          {unread && <View className="h-1.5 w-1.5 rounded-full bg-coral" />}
          <Text className={`font-bold text-[12px] ${unread ? "text-navy" : "text-sub"}`}>
            {item.category}
          </Text>
        </View>
        <Text className="text-[12px] text-sub">{item.timeLabel}</Text>
      </View>
      <Text className={`mt-1 text-[16px] ${unread ? "font-bold" : "font-medium"}`}>
        {item.title}
      </Text>
      <Text className="mt-1 text-[12px] text-sub">{item.body}</Text>
    </Pressable>
  );
}

function EmptyNotifications() {
  return (
    <View className="flex-1 items-center justify-center pb-24">
      <View className="h-[120px] w-[120px] items-center justify-center rounded-full bg-line">
        <Bell size={36} color={colors.sub} />
      </View>
      <Text className="mt-5 font-bold text-[17px]">아직 알림이 없어요</Text>
      <Text className="mt-1.5 text-[13px] text-sub">탑승한 배 소식이 생기면 여기에 모여요</Text>
    </View>
  );
}

export default function Notifications() {
  const { mockEmpty } = useLocalSearchParams<{ mockEmpty?: string }>();
  const { unreadIds, markAllRead } = useNotificationListStore();
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const items = mockEmpty === "1" ? [] : NOTIFICATIONS;

  if (!isLoggedIn) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="알림" />
        <GuestPrompt
          title="로그인하고 알림을 받아요"
          description="탑승한 배와 팔로우한 작가 소식을 알려드려요"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title="알림"
        right={
          unreadIds.length > 0 && items.length > 0 ? (
            <Pressable onPress={markAllRead} hitSlop={8}>
              <Text className="font-medium text-[13px] text-sub">모두 읽음</Text>
            </Pressable>
          ) : undefined
        }
      />
      {items.length === 0 ? (
        <EmptyNotifications />
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          {SECTIONS.map((section) => {
            const sectionItems = items.filter((item) => item.section === section.key);
            if (sectionItems.length === 0) return null;
            return (
              <View key={section.key} className="pt-4">
                <Text className="font-medium text-[13px] text-sub">{section.label}</Text>
                {sectionItems.map((item) => (
                  <NotificationRow key={item.id} item={item} unread={unreadIds.includes(item.id)} />
                ))}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
