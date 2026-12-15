import Constants from "expo-constants";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import ModeSwitchCard from "@/features/artistMode/components/ModeSwitchCard";
import useArtistIdentity from "@/features/artistMode/hooks/useArtistIdentity";
import GuestPrompt from "@/features/auth/components/GuestPrompt";
import { goGuestHome } from "@/features/auth/lib/goGuestHome";
import { logout } from "@/features/auth/lib/session";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import ActivityStats from "@/features/mypage/components/ActivityStats";
import ArtistApplyBanner from "@/features/mypage/components/ArtistApplyBanner";
import { MenuRow, MenuSection } from "@/features/mypage/components/MenuRow";
import PaymentTodoCard from "@/features/mypage/components/PaymentTodoCard";
import WalletCard from "@/features/mypage/components/WalletCard";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import { countryLabel } from "@/features/mypage/lib/toMyProfile";
import type { MyProfile } from "@/features/mypage/types";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import { LANGUAGE_LABEL } from "@/features/settings/constants";
import { useMyTicketList } from "@/features/ticket/hooks/useMyTickets";
import { toRemainingLabel } from "@/features/ticket/lib/ticketDate";
import MainHeader from "@/shared/components/layout/MainHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";
import { useAutoConnectWallet } from "@/features/web3/hooks/useCircleWallet";
import useWalletView from "@/features/wallet/hooks/useWalletView";

const APP_VERSION = Constants.expoConfig?.version ?? "1.0.0";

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
      // 회원가입은 로그인 화면 아래 링크로 들어간다 (로그인 버튼 하나만)
      signUp={false}
    />
  );
}

function MyPageBody({ profile }: { profile: MyProfile }) {
  const t = useT();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const mockWallet = usePaymentMethodStore((state) =>
    state.methods.find((method) => method.kind === "usdc"),
  );
  // 실제 지갑: 있는 지갑은 자동 연결하고 실제 잔액을 보여 준다
  const { checking } = useAutoConnectWallet();
  const liveWallet = useWalletView();
  const hasWallet = liveWallet.live ? liveWallet.hasWallet : Boolean(mockWallet);
  const walletBalance = liveWallet.live
    ? liveWallet.hasWallet && !liveWallet.loading
      ? liveWallet.balance
      : undefined
    : mockWallet?.balance;
  const walletLoading =
    liveWallet.live && (checking || (liveWallet.hasWallet && liveWallet.loading));
  const { language, currency, followingCount: followCount } = profile;
  // 결제 대기 배너는 내 뱃표 탭과 같은 기준: 지금 결제할 수 있는 건수 · 가장 가까운 기한 (서버 pendingPayment)
  const activeTickets = useMyTicketList("active");
  const pending = activeTickets.pendingPayment;
  const pendingCount = pending?.count ?? 0;
  const pendingId = pending?.participationId;
  const pendingTitle =
    activeTickets.tickets.find((ticket) => ticket.id === String(pendingId))?.item.title ?? "";
  const country = countryLabel(profile.countryCode);
  const profileImage = resolveFileUrl(profile.profileImageUrl);
  const artist = useArtistIdentity();
  const artistAccount = useSessionStore((state) => state.user?.role === "artist");

  const openPaymentDue = () => {
    if (pendingCount === 1 && pendingId !== undefined) {
      router.push({ pathname: "/tickets/[ticketId]", params: { ticketId: String(pendingId) } });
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
        {profileImage ? (
          <Image
            source={profileImage}
            style={{ width: 56, height: 56, borderRadius: 28 }}
            contentFit="cover"
          />
        ) : (
          <View className="h-14 w-14 rounded-full bg-line" />
        )}
        <View className="flex-1">
          <Text className="font-bold text-[18px]">{profile.nickname}</Text>
          <Text className="mt-1 text-[12px] text-sub">
            {t("팬 · {{country}} · {{joined}}", {
              country: t(country),
              joined: profile.joinedLabel,
            })}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/profile-edit")}
          className="h-8 items-center justify-center rounded-full border border-line bg-card px-3"
        >
          <Text className="font-medium text-[12px]">프로필 편집</Text>
        </Pressable>
      </View>

      <View className="gap-3 px-5 pt-4">
        {pendingCount > 0 && pendingId !== undefined && (
          <PaymentTodoCard
            title={pendingTitle}
            count={pendingCount}
            remainingLabel={toRemainingLabel(pending?.nearestDeadline) ?? "-"}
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
              value: profile.proposalCount,
              onPress: () =>
                router.push({ pathname: "/my-activity", params: { tab: "proposals" } }),
            },
            {
              label: "지난 뱃표",
              value: profile.pastParticipationCount,
              onPress: () => router.navigate({ pathname: "/ticket", params: { tab: "past" } }),
            },
          ]}
        />
        <WalletCard
          balance={walletBalance}
          loading={walletLoading}
          onPress={
            hasWallet || walletLoading ? () => router.push("/wallet") : () => setWalletOpen(true)
          }
        />
        {!artist.approved && (
          <ArtistApplyBanner
            status={profile.artistApply.status}
            appliedAt={profile.artistApply.appliedAt}
            artistAccount={artistAccount}
            revoked={profile.artistApply.revoked}
          />
        )}
      </View>

      <View className="mt-4">
        <MenuSection title="내 활동">
          <MenuRow
            label="팔로우한 작가"
            value={t("{{n}}명", { n: followCount })}
            onPress={() => router.push("/following")}
          />
          <MenuRow
            label="내 제안·응답"
            value={t("{{n}}건", { n: profile.proposalCount + profile.surveyResponseCount })}
            onPress={() => router.push("/my-activity")}
          />
        </MenuSection>
        <MenuSection title="설정">
          <MenuRow label="결제 수단" onPress={() => router.push("/payment-methods")} />
          <MenuRow label="알림 설정" onPress={() => router.push("/settings/notifications")} />
          <MenuRow
            label="국가 · 언어 · 통화"
            value={`${t(country)} · ${LANGUAGE_LABEL[language]} · ${currency}`}
            onPress={() => router.push("/settings/region")}
          />
          <MenuRow
            label="배송지"
            value={profile.defaultAddressSummary ?? "등록된 배송지가 없어요"}
            onPress={() => router.push("/addresses")}
          />
        </MenuSection>
        <MenuSection title="고객 지원">
          <MenuRow label="고객센터" onPress={() => router.push("/support")} />
          <MenuRow label="약관 및 정책" onPress={() => router.push("/terms")} />
        </MenuSection>
        {artist.approved && (
          <MenuSection title="모드 전환">
            <MenuRow
              label="작가 모드 전환"
              value={t("{{name}} · 할 일 {{n}}", { name: artist.artistName, n: artist.todoCount })}
              onPress={() => router.push("/artist/switching")}
            />
          </MenuSection>
        )}
        <MenuSection title="계정">
          <MenuRow label="로그아웃" onPress={() => setLogoutVisible(true)} />
          <MenuRow label="회원 탈퇴" muted onPress={() => router.push("/withdraw")} />
        </MenuSection>
        <View className="h-2 bg-[#F5F3EE]" />
        <Text className="pt-8 text-center text-[12px] text-sub">
          {t("앱 버전 {{version}}", { version: APP_VERSION })}
        </Text>
      </View>

      <WalletCreateSheet visible={walletOpen} onClose={() => setWalletOpen(false)} />
      <ConfirmDialog
        visible={logoutVisible}
        title="로그아웃할까요?"
        confirmLabel="로그아웃"
        onCancel={() => setLogoutVisible(false)}
        onConfirm={() => {
          setLogoutVisible(false);
          logout();
          useToastStore.getState().show("로그아웃했어요");
          // 로그인 화면 대신 홈(조각보 탭)으로. 비로그인으로 둘러보다 필요할 때 로그인한다
          goGuestHome();
        }}
      />
    </ScrollView>
  );
}

export default function MyPage() {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const setApplyStatus = useArtistApplyStore((state) => state.setStatus);
  const unreadCount = useUnreadNotificationCount();
  const { data, isPending, isError, error, refetch } = useMyProfileQuery();
  const applyStatus = data?.artistApply.status;

  // 작가 모드 표시(useArtistIdentity)가 서버 신청 상태를 따르도록 맞춘다
  useEffect(() => {
    if (applyStatus) setApplyStatus(applyStatus);
  }, [applyStatus, setApplyStatus]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader
        notificationCount={unreadCount}
        onPressLogo={() => router.navigate("/")}
        onPressCountry={() => router.push("/settings/region")}
      />
      {!isLoggedIn ? (
        <GuestBody />
      ) : isError ? (
        <QueryErrorView error={error} onRetry={() => refetch()} />
      ) : isPending || !data ? (
        <MyPageSkeleton />
      ) : (
        <MyPageBody profile={data} />
      )}
    </SafeAreaView>
  );
}
