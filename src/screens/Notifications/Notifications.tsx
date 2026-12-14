import { router } from "expo-router";
import { Bell } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GuestPrompt from "@/features/auth/components/GuestPrompt";
import useNotifications, {
  useClearNotifications,
  useDeleteNotificationItem,
  useMarkNotificationsRead,
} from "@/features/notification/hooks/useNotifications";
import {
  type AppNotification,
  notificationHref,
  notificationTimeLabel,
} from "@/features/notification/lib/toAppNotification";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useLanguageStore, useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const SECTION_LABEL: Record<AppNotification["section"], string> = {
  today: "오늘",
  earlier: "지난 알림",
};

function NotificationRow({
  item,
  showSection,
  onPress,
  onLongPress,
}: {
  item: AppNotification;
  showSection: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const t = useT();
  // 시간 표시는 지금 앱 언어로 (언어를 바꾸면 다시 그린다)
  const language = useLanguageStore((state) => state.language);
  const unread = !item.read;

  return (
    <View>
      {showSection && (
        <Text className="pt-4 font-medium text-[13px] text-sub">{SECTION_LABEL[item.section]}</Text>
      )}
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        className="border-b border-line py-3"
        accessibilityHint={t("길게 누르면 삭제할 수 있어요")}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-1.5">
            {unread && <View className="h-1.5 w-1.5 rounded-full bg-coral" />}
            <Text className={`font-bold text-[12px] ${unread ? "text-navy" : "text-sub"}`}>
              {item.category}
            </Text>
          </View>
          <Text className="text-[12px] text-sub">
            {notificationTimeLabel(item.createdAt, new Date(), language)}
          </Text>
        </View>
        <Text className={`mt-1 text-[16px] ${unread ? "font-bold" : "font-medium"}`}>
          {item.title}
        </Text>
        <Text className="mt-1 text-[12px] text-sub">{item.body}</Text>
      </Pressable>
    </View>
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

function NotificationList() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const deleteOne = useDeleteNotificationItem();
  const clearAll = useClearNotifications();
  // 삭제 확인: 알림 하나(id) 또는 전체("all")
  const [confirm, setConfirm] = useState<number | "all">();
  const items = data?.items ?? [];

  const runDelete = async () => {
    const target = confirm;
    setConfirm(undefined);
    try {
      if (target === "all") await clearAll.mutateAsync();
      else if (target !== undefined)
        await deleteOne.mutateAsync({ notificationId: String(target) });
    } catch (error) {
      useToastStore.getState().show(getApiErrorMessage(error, "알림을 삭제하지 못했어요"));
    }
  };
  const unreadCount = data?.unreadCount ?? 0;

  return (
    <>
      <BackHeader
        title="알림"
        right={
          unreadCount > 0 && items.length > 0 ? (
            <Pressable
              onPress={() => markRead.mutate({ data: { all: true } })}
              disabled={markRead.isPending}
              hitSlop={8}
            >
              <Text className="font-medium text-[13px] text-sub">모두 읽음</Text>
            </Pressable>
          ) : undefined
        }
      />
      {isPending ? (
        <ActivityIndicator className="pt-20" color={colors.sub} />
      ) : isError ? (
        <QueryErrorView error={error} onRetry={() => refetch()} />
      ) : items.length === 0 ? (
        <EmptyNotifications />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          renderItem={({ item, index }) => (
            <NotificationRow
              item={item}
              showSection={index === 0 || items[index - 1].section !== item.section}
              onPress={() => {
                if (!item.read) markRead.mutate({ data: { notificationIds: [item.id] } });
                const href = notificationHref(item.target, item.type);
                if (href) router.push(href);
              }}
              onLongPress={() => setConfirm(item.id)}
            />
          )}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator className="py-4" color={colors.sub} />
            ) : (
              <View className="items-center pt-6">
                <Text className="text-[12px] text-sub">알림을 길게 누르면 삭제할 수 있어요</Text>
                <Pressable
                  onPress={() => setConfirm("all")}
                  disabled={clearAll.isPending}
                  hitSlop={8}
                  className="mt-3"
                >
                  <Text className="font-medium text-[13px] text-sub underline">알림 전체 삭제</Text>
                </Pressable>
              </View>
            )
          }
        />
      )}
      <ConfirmDialog
        visible={confirm !== undefined}
        title={confirm === "all" ? "알림을 모두 삭제할까요?" : "이 알림을 삭제할까요?"}
        description="삭제한 알림은 다시 볼 수 없어요"
        confirmLabel="삭제"
        destructive
        onCancel={() => setConfirm(undefined)}
        onConfirm={runDelete}
      />
    </>
  );
}

export default function Notifications() {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);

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
      <NotificationList />
    </SafeAreaView>
  );
}
