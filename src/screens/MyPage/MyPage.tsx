import Constants from "expo-constants";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { shortAddress, useAddressStore } from "@/features/address/store/addressStore";
import {
  type ArtistApplyStatus,
  useArtistApplyStore,
} from "@/features/artistApply/store/artistApplyStore";
import ModeSwitchCard from "@/features/artistMode/components/ModeSwitchCard";
import useArtistIdentity from "@/features/artistMode/hooks/useArtistIdentity";
import GuestPrompt from "@/features/auth/components/GuestPrompt";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import { useFollowStore } from "@/features/follow/store/followStore";
import ActivityStats from "@/features/mypage/components/ActivityStats";
import ArtistApplyBanner from "@/features/mypage/components/ArtistApplyBanner";
import { MenuRow, MenuSection } from "@/features/mypage/components/MenuRow";
import PaymentTodoCard from "@/features/mypage/components/PaymentTodoCard";
import WalletCard from "@/features/mypage/components/WalletCard";
import useMyActivity from "@/features/mypage/hooks/useMyActivity";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import type { MyProfile } from "@/features/mypage/types";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import { LANGUAGE_LABEL } from "@/features/settings/constants";
import { useSettingsStore } from "@/features/settings/store/settingsStore";
import { ACTIVE_STATUS_ORDER } from "@/features/ticket/constants";
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import MainHeader from "@/shared/components/layout/MainHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

const APP_VERSION = Constants.expoConfig?.version ?? "1.0.0";
const APPLY_PARAMS: ArtistApplyStatus[] = ["none", "pending", "approved", "rejected"];

const comingSoon = () => useToastStore.getState().show("준비 중인 화면이에요");

function MyPageSkeleton() {
  return (
    <View className="gap-4 px-5 pt-3">
      <View className="flex-row items-center gap-3">
        <Skeleton width={56} height={56} radius={28} />
        <View className="gap-2">
          <Skeleton width={120} height={18} />
          <Skeleton width={160} height={12} />
        </View>
      </View>
      <Skeleton height={68} radius={12} />
      <Skeleton height={102} radius={14} />
      <Skeleton height={61} radius={14} />
    </View>
  );
}

function GuestBody() {
  return (
    <GuestPrompt
      title="로그인하고 내 활동을 확인해요"
      description="뱃표, 지갑, 팔로우한 작가를 한곳에서 볼 수 있어요"
      bottomInset={TAB_BAR_HEIGHT}
    />
  );
}

function MyPageBody({ profile }: { profile: MyProfile }) {
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const setLoggedIn = useSessionStore((state) => state.setLoggedIn);
  const nickname = useSessionStore((state) => state.user?.nickname);
  const followCount = useFollowStore((state) => state.followingIds.length);
  const wallet = usePaymentMethodStore((state) =>
    state.methods.find((method) => method.kind === "usdc"),
  );
  const { language, currency } = useSettingsStore();
  const defaultAddress = useAddressStore((state) =>
    state.addresses.find((item) => item.id === state.defaultId),
  );
  const { proposals, responses } = useMyActivity();
  const { tickets } = useMyTickets();
  const paymentDue = tickets.filter((ticket) => ticket.status === "paymentDue");
  const pastCount = tickets.filter(
    (ticket) => !(ACTIVE_STATUS_ORDER as string[]).includes(ticket.status),
  ).length;
  const country = COUNTRY_LABEL[MY_COUNTRY];
  const artist = useArtistIdentity();

  const openPaymentDue = () => {
    if (paymentDue.length === 1) {
      router.push({ pathname: "/tickets/[ticketId]", params: { ticketId: paymentDue[0].id } });
      return;
    }
    router.navigate("/ticket");
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}>
      {artist.approved && (
        <View className="px-5 pt-3">
          <ModeSwitchCard artistName={artist.artistName} todoCount={artist.todoCount} />
        </View>
      )}
      <View className="flex-row items-center gap-3 px-5 pt-3">
        <View className="h-14 w-14 rounded-full bg-line" />
        <View className="flex-1">
          <Text className="font-bold text-[18px]">{nickname ?? profile.nickname}</Text>
          <Text className="mt-1 text-[12px] text-sub">
            팬 · {country} · {profile.joinedLabel}
          </Text>
        </View>
        <Pressable
          onPress={comingSoon}
          className="h-8 items-center justify-center rounded-full border border-line bg-card px-3"
        >
          <Text className="font-medium text-[12px]">프로필 편집</Text>
        </Pressable>
      </View>

      <View className="gap-3 px-5 pt-4">
        {paymentDue.length > 0 && (
          <PaymentTodoCard
            title={paymentDue[0].item.title}
            count={paymentDue.length}
            remainingLabel={paymentDue[0].item.remainingLabel ?? ""}
            onPress={openPaymentDue}
          />
        )}
        <ActivityStats
          stats={[
            {
              label: "팔로우한 작가",
              value: followCount,
              onPress: () => router.push("/following"),
            },
            {
              label: "내 제안",
              value: proposals.length,
              onPress: () =>
                router.push({ pathname: "/my-activity", params: { tab: "proposals" } }),
            },
            {
              label: "지난 뱃표",
              value: pastCount,
              onPress: () => router.navigate({ pathname: "/ticket", params: { tab: "past" } }),
            },
          ]}
        />
        <WalletCard
          balance={wallet?.balance}
          onPress={wallet ? () => router.push("/wallet") : () => setWalletOpen(true)}
        />
        {!artist.approved && <ArtistApplyBanner />}
      </View>

      <View className="mt-4">
        <MenuSection title="내 활동">
          <MenuRow
            label="팔로우한 작가"
            value={`${followCount}명`}
            onPress={() => router.push("/following")}
          />
          <MenuRow
            label="내 제안·응답"
            value={`${proposals.length + responses.length}건`}
            onPress={() => router.push("/my-activity")}
          />
        </MenuSection>
        <MenuSection title="설정">
          <MenuRow label="결제 수단" onPress={() => router.push("/payment-methods")} />
          <MenuRow label="알림 설정" onPress={() => router.push("/settings/notifications")} />
          <MenuRow
            label="국가 · 언어 · 통화"
            value={`${country} · ${LANGUAGE_LABEL[language]} · ${currency}`}
            onPress={() => router.push("/settings/region")}
          />
          <MenuRow
            label="배송지"
            value={shortAddress(defaultAddress)}
            onPress={() => router.push("/addresses")}
          />
        </MenuSection>
        <MenuSection title="고객 지원">
          <MenuRow label="고객센터" onPress={comingSoon} />
          <MenuRow label="약관 및 정책" onPress={comingSoon} />
        </MenuSection>
        {artist.approved && (
          <MenuSection title="모드 전환">
            <MenuRow
              label="작가 모드 전환"
              value={`${artist.artistName} · 할 일 ${artist.todoCount}`}
              onPress={() => router.push("/artist/switching")}
            />
          </MenuSection>
        )}
        <MenuSection title="계정">
          <MenuRow label="로그아웃" onPress={() => setLogoutVisible(true)} />
          <MenuRow label="회원 탈퇴" muted onPress={() => router.push("/withdraw")} />
        </MenuSection>
        <View className="h-2 bg-[#F5F3EE]" />
        <Text className="pt-8 text-center text-[12px] text-sub">앱 버전 {APP_VERSION}</Text>
      </View>

      <WalletCreateSheet visible={walletOpen} onClose={() => setWalletOpen(false)} />
      <ConfirmDialog
        visible={logoutVisible}
        title="로그아웃할까요?"
        confirmLabel="로그아웃"
        onCancel={() => setLogoutVisible(false)}
        onConfirm={() => {
          setLogoutVisible(false);
          setLoggedIn(false);
          useToastStore.getState().show("로그아웃했어요");
        }}
      />
    </ScrollView>
  );
}

export default function MyPage() {
  const { apply } = useLocalSearchParams<{ apply?: string }>();
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const setApplyStatus = useArtistApplyStore((state) => state.setStatus);
  const unreadCount = useUnreadNotificationCount();
  const { data, isPending } = useMyProfileQuery();

  useEffect(() => {
    const status = APPLY_PARAMS.find((item) => item === apply);
    if (status) setApplyStatus(status);
  }, [apply, setApplyStatus]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader
        notificationCount={unreadCount}
        onPressLogo={() => router.navigate("/")}
        onPressCountry={() => router.push("/settings/region")}
      />
      {!isLoggedIn ? (
        <GuestBody />
      ) : isPending || !data ? (
        <MyPageSkeleton />
      ) : (
        <MyPageBody profile={data} />
      )}
    </SafeAreaView>
  );
}
