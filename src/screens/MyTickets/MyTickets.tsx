import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { type ReactNode, useCallback, useRef, useState } from "react";
import { type NativeScrollEvent, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GuestPrompt from "@/features/auth/components/GuestPrompt";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import {
  ACTIVE_GROUP_LABEL,
  ACTIVE_GROUP_OF,
  ACTIVE_GROUP_ORDER,
  ACTIVE_STATUS_ORDER,
  PAST_GROUP_LABEL,
  PAST_GROUP_OF,
} from "@/features/ticket/constants";
import PaymentDueBanner from "@/features/ticket/components/PaymentDueBanner";
import TicketCard from "@/features/ticket/components/TicketCard";
import { useMyTicketList } from "@/features/ticket/hooks/useMyTickets";
import { toRemainingLabel } from "@/features/ticket/lib/ticketDate";
import type {
  ActiveTicketGroup,
  ActiveTicketStatus,
  PastTicketGroup,
  PastTicketStatus,
  Ticket,
  TicketFilter,
  TicketTab,
} from "@/features/ticket/types";
import MainHeader from "@/shared/components/layout/MainHeader";
import TopTabs from "@/shared/components/layout/TopTabs";
import CenterButton from "@/shared/components/ui/CenterButton";
import Chip from "@/shared/components/ui/Chip";
import EmptyState from "@/shared/components/ui/EmptyState";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useSessionStore } from "@/shared/stores/sessionStore";

const emptyMagpieBoat = require("@/assets/images/made/list/empty-magpie-boat.webp");

type ActiveTicket = Ticket & { status: ActiveTicketStatus };

const TABS = [
  { key: "active", label: "진행 중" },
  { key: "past", label: "지난 뱃표" },
] as const;

const LOAD_MORE_OFFSET = 240;

const isActive = (ticket: Ticket): ticket is ActiveTicket =>
  (ACTIVE_STATUS_ORDER as string[]).includes(ticket.status);

const openTicket = (ticketId: string) =>
  router.push({ pathname: "/tickets/[ticketId]", params: { ticketId } });

// 바닥 근처까지 내리면 다음 페이지
const isNearBottom = ({ layoutMeasurement, contentOffset, contentSize }: NativeScrollEvent) =>
  layoutMeasurement.height + contentOffset.y >= contentSize.height - LOAD_MORE_OFFSET;

type TicketList = ReturnType<typeof useMyTicketList>;

function TicketScroll({ list, children }: { list: TicketList; children: ReactNode }) {
  const loadMore = () => {
    if (list.hasNextPage && !list.isFetchingNextPage) list.fetchNextPage();
  };

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
      scrollEventThrottle={200}
      onScroll={({ nativeEvent }) => isNearBottom(nativeEvent) && loadMore()}
    >
      {children}
      {list.isFetchingNextPage && (
        <View className="px-5 pt-3">
          <Skeleton height={116} radius={14} />
        </View>
      )}
    </ScrollView>
  );
}

function TicketSkeleton() {
  return (
    <View className="gap-3 px-5 pt-4">
      <Skeleton height={44} radius={12} />
      <Skeleton width={260} height={34} radius={17} />
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} height={116} radius={14} />
      ))}
    </View>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <View className="items-center px-5 pt-14">
      <View className="h-[120px] w-[120px] rounded-full bg-[#E8E2D6]" />
      <Text className="mt-6 font-bold text-[17px]">뱃표를 불러오지 못했어요</Text>
      <Text className="mt-1.5 text-[13px] text-sub">인터넷 연결을 확인하고 다시 시도해 주세요</Text>
      <CenterButton label="다시 시도" className="mt-6" onPress={onRetry} />
    </View>
  );
}

function EmptyTickets() {
  return (
    <View className="flex-1 justify-center" style={{ paddingBottom: TAB_BAR_HEIGHT }}>
      <EmptyState
        image={emptyMagpieBoat}
        imageWidth={296}
        imageHeight={178}
        title="아직 탑승한 배가 없어요"
        description="마음에 드는 굿즈 배에 탑승해 보세요"
        action={
          <CenterButton
            label="공동제작 둘러보기"
            onPress={() => router.navigate("/coproduction")}
          />
        }
      />
    </View>
  );
}

type PastFilter = "all" | PastTicketGroup;

const PAST_FILTERS: { key: PastFilter; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "received", label: PAST_GROUP_LABEL.received },
  { key: "ended", label: PAST_GROUP_LABEL.ended },
];

function PastTickets({ list }: { list: TicketList }) {
  const [filter, setFilter] = useState<PastFilter>("all");
  const { tickets } = list;
  const visible = tickets.filter(
    (ticket) => filter === "all" || PAST_GROUP_OF[ticket.status as PastTicketStatus] === filter,
  );

  if (tickets.length === 0) {
    return (
      <View className="flex-1 justify-center" style={{ paddingBottom: TAB_BAR_HEIGHT }}>
        <EmptyState
          image={emptyMagpieBoat}
          imageWidth={296}
          imageHeight={178}
          title="아직 지난 뱃표가 없어요"
          description="굿즈를 받거나 끝난 배는 여기에 모여요"
        />
      </View>
    );
  }

  return (
    <TicketScroll list={list}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5 pt-4"
      >
        {PAST_FILTERS.map(({ key, label }) => (
          <Chip key={key} label={label} selected={filter === key} onPress={() => setFilter(key)} />
        ))}
      </ScrollView>
      <View className="gap-3 px-5 pt-5">
        {visible.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} onPress={() => openTicket(ticket.id)} />
        ))}
      </View>
    </TicketScroll>
  );
}

function ActiveTickets({ list }: { list: TicketList }) {
  const t = useT();
  const [filter, setFilter] = useState<TicketFilter>("all");
  const tickets = list.tickets.filter(isActive);
  const groups = ACTIVE_GROUP_ORDER.map((group) => ({
    group,
    items: tickets
      .filter((ticket) => ACTIVE_GROUP_OF[ticket.status] === group)
      .sort(
        (a, b) => ACTIVE_STATUS_ORDER.indexOf(a.status) - ACTIVE_STATUS_ORDER.indexOf(b.status),
      ),
  })).filter((entry) => entry.items.length > 0);
  const visibleGroups =
    filter === "all" ? groups : groups.filter((entry) => entry.group === filter);

  // 칩 개수는 아직 안 불러온 페이지까지 포함한 서버 집계를 우선한다
  const groupCount = (group: ActiveTicketGroup, loaded: number) => {
    const statuses = ACTIVE_STATUS_ORDER.filter((status) => ACTIVE_GROUP_OF[status] === group);
    const counted = statuses.reduce((sum, status) => sum + (list.counts[status] ?? 0), 0);
    return Math.max(counted, loaded);
  };
  const totalCount = Math.max(
    tickets.length,
    ACTIVE_STATUS_ORDER.reduce((sum, status) => sum + (list.counts[status] ?? 0), 0),
  );
  const pending = list.pendingPayment;
  const pendingCount = pending?.count ?? 0;
  const pendingRemaining = toRemainingLabel(pending?.nearestDeadline);

  if (tickets.length === 0) return <EmptyTickets />;

  return (
    <TicketScroll list={list}>
      {pendingCount > 0 && pending?.participationId !== undefined && (
        <View className="px-5 pt-5">
          <PaymentDueBanner
            count={pendingCount}
            remainingLabel={pendingRemaining ?? "-"}
            onPress={() => openTicket(String(pending.participationId))}
          />
        </View>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5 pt-3"
      >
        <Chip
          label={`${t("전체")} ${totalCount}`}
          selected={filter === "all"}
          onPress={() => setFilter("all")}
        />
        {groups.map((entry) => (
          <Chip
            key={entry.group}
            label={`${t(ACTIVE_GROUP_LABEL[entry.group])} ${groupCount(entry.group, entry.items.length)}`}
            selected={filter === entry.group}
            onPress={() => setFilter(entry.group)}
          />
        ))}
      </ScrollView>
      <View className="gap-6 px-5 pt-5">
        {visibleGroups.map((entry) => (
          <View key={entry.group} className="gap-3">
            {filter === "all" && (
              <Text className="font-bold text-[17px]">
                {ACTIVE_GROUP_LABEL[entry.group]}{" "}
                <Text className="font-bold text-[17px] text-navy">
                  {groupCount(entry.group, entry.items.length)}
                </Text>
              </Text>
            )}
            {entry.items.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} onPress={() => openTicket(ticket.id)} />
            ))}
          </View>
        ))}
      </View>
    </TicketScroll>
  );
}

function TabBody({ tab }: { tab: TicketTab }) {
  const list = useMyTicketList(tab);
  const { refetch } = list;
  // 뱃표 탭에 다시 들어오면(다른 화면·탭에 다녀옴) 상태를 새로 받는다. 처음 들어올 때는 이미 받고 있다
  const focusedBefore = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedBefore.current) void refetch();
      focusedBefore.current = true;
    }, [refetch]),
  );

  if (list.isError) return <ErrorState onRetry={() => list.refetch()} />;
  if (list.isPending) return <TicketSkeleton />;

  return tab === "active" ? <ActiveTickets list={list} /> : <PastTickets list={list} />;
}

export default function MyTickets() {
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<TicketTab>(tabParam === "past" ? "past" : "active");
  const unreadCount = useUnreadNotificationCount();
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader
        notificationCount={unreadCount}
        onPressLogo={() => router.navigate("/")}
        onPressCountry={() => router.navigate("/mypage")}
      />
      {!isLoggedIn ? (
        <GuestPrompt
          title="로그인하고 내 뱃표를 확인해요"
          description="탑승한 배의 결제·제작·배송 소식을 한곳에서 볼 수 있어요"
          bottomInset={TAB_BAR_HEIGHT}
        />
      ) : (
        <>
          <TopTabs tabs={TABS} activeKey={tab} onChange={setTab} />
          <View className="flex-1">
            <TabBody key={tab} tab={tab} />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
