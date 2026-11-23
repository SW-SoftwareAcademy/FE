import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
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
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import type {
  ActiveTicketStatus,
  PastTicketGroup,
  PastTicketStatus,
  Ticket,
  TicketFilter,
} from "@/features/ticket/types";
import MainHeader from "@/shared/components/layout/MainHeader";
import TopTabs from "@/shared/components/layout/TopTabs";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import EmptyState from "@/shared/components/ui/EmptyState";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useSessionStore } from "@/shared/stores/sessionStore";

const emptyMagpieBoat = require("@/assets/images/made/list/empty-magpie-boat.webp");

type ActiveTicket = Ticket & { status: ActiveTicketStatus };
type TabKey = "active" | "past";

const TABS = [
  { key: "active", label: "진행 중" },
  { key: "past", label: "지난 뱃표" },
] as const;

const isActive = (ticket: Ticket): ticket is ActiveTicket =>
  (ACTIVE_STATUS_ORDER as string[]).includes(ticket.status);

const openTicket = (ticket: Ticket) =>
  router.push({ pathname: "/tickets/[ticketId]", params: { ticketId: ticket.id } });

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
          <Button
            label="공동제작 둘러보기"
            className="w-[200px]"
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

function PastTickets({ tickets }: { tickets: Ticket[] }) {
  const [filter, setFilter] = useState<PastFilter>("all");
  const visible = [...tickets]
    .sort((a, b) => (b.meta.endedAt ?? "").localeCompare(a.meta.endedAt ?? ""))
    .filter(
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
    <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}>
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
          <TicketCard key={ticket.id} ticket={ticket} onPress={() => openTicket(ticket)} />
        ))}
      </View>
    </ScrollView>
  );
}

function ActiveTickets({ tickets }: { tickets: ActiveTicket[] }) {
  const [filter, setFilter] = useState<TicketFilter>("all");
  const groups = ACTIVE_GROUP_ORDER.map((group) => ({
    group,
    items: tickets
      .filter((ticket) => ACTIVE_GROUP_OF[ticket.status] === group)
      .sort(
        (a, b) => ACTIVE_STATUS_ORDER.indexOf(a.status) - ACTIVE_STATUS_ORDER.indexOf(b.status),
      ),
  })).filter((entry) => entry.items.length > 0);
  const paymentDue = tickets.filter((ticket) => ticket.status === "paymentDue");
  const visibleGroups =
    filter === "all" ? groups : groups.filter((entry) => entry.group === filter);

  if (tickets.length === 0) return <EmptyTickets />;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}>
      {paymentDue.length > 0 && (
        <View className="px-5 pt-5">
          <PaymentDueBanner
            count={paymentDue.length}
            remainingLabel={paymentDue[0].item.remainingLabel}
            onPress={() => openTicket(paymentDue[0])}
          />
        </View>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5 pt-3"
      >
        <Chip
          label={`전체 ${tickets.length}`}
          selected={filter === "all"}
          onPress={() => setFilter("all")}
        />
        {groups.map((entry) => (
          <Chip
            key={entry.group}
            label={`${ACTIVE_GROUP_LABEL[entry.group]} ${entry.items.length}`}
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
                <Text className="font-bold text-[17px] text-navy">{entry.items.length}</Text>
              </Text>
            )}
            {entry.items.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} onPress={() => openTicket(ticket)} />
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default function MyTickets() {
  const { mockEmpty, tab: tabParam } = useLocalSearchParams<{ mockEmpty?: string; tab?: string }>();
  const [tab, setTab] = useState<TabKey>(tabParam === "past" ? "past" : "active");
  const { tickets, isPending } = useMyTickets();
  const unreadCount = useUnreadNotificationCount();
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const active = mockEmpty === "1" ? [] : tickets.filter(isActive);
  const past = mockEmpty === "1" ? [] : tickets.filter((ticket) => !isActive(ticket));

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
          <View className="h-1 bg-line" />
        </>
      )}
      <View className={isLoggedIn ? "flex-1" : "hidden"}>
        {isPending ? (
          <TicketSkeleton />
        ) : tab === "active" ? (
          <ActiveTickets tickets={active} />
        ) : (
          <PastTickets tickets={past} />
        )}
      </View>
    </SafeAreaView>
  );
}
