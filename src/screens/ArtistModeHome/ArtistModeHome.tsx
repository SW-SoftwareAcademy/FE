import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import TodoProposalIcon from "@/assets/icons/artist/home/todo-proposal.svg";
import TodoShipIcon from "@/assets/icons/artist/home/todo-ship.svg";
import { useNewProposalSummary } from "@/features/studio/hooks/useReceivedProposals";
import PayingShipScroll from "@/features/artistHome/components/PayingShipScroll";
import TodoCard from "@/features/artistHome/components/TodoCard";
import useArtistHomeQuery from "@/features/artistHome/hooks/useArtistHomeQuery";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import { getApiErrorMessage } from "@/shared/api/apiError";
import MainHeader from "@/shared/components/layout/MainHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { tr, useT } from "@/shared/i18n";

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

const todayLabel = () => {
  const now = new Date();
  return tr("{{month}}월 {{day}}일 {{weekday}}", {
    month: now.getMonth() + 1,
    day: now.getDate(),
    weekday: tr(WEEKDAYS[now.getDay()]),
  });
};

function EmptyHome({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <View className="flex-1 items-center justify-center px-5">
      <Text className="text-center font-medium text-[17px]">{title}</Text>
      <Text className="mt-1.5 text-center text-[14px] leading-[22px] text-sub">{description}</Text>
      <Pressable
        onPress={onAction}
        className="mt-6 h-10 items-center justify-center rounded-full border border-ink px-4"
        accessibilityRole="button"
      >
        <Text className="font-medium text-[14px]">{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

function HomeSkeleton() {
  return (
    <View className="px-5 pt-[19px]">
      <Skeleton width={80} height={12} />
      <Skeleton width={120} height={24} style={{ marginTop: 8 }} />
      <Skeleton height={210} radius={16} style={{ marginTop: 20 }} />
      <Skeleton height={98} radius={14} style={{ marginTop: 26 }} />
      <Skeleton height={98} radius={14} style={{ marginTop: 12 }} />
    </View>
  );
}

export default function ArtistModeHome() {
  const t = useT();
  const { data, isPending, isError, error, refetch } = useArtistHomeQuery();
  const unreadCount = useUnreadNotificationCount();
  const newProposals = useNewProposalSummary();

  const goStudio = () => router.push("/artist/studio");
  const goGuide = () => router.push("/artist/guide");

  const renderBody = () => {
    if (isPending) return <HomeSkeleton />;

    if (isError || !data) {
      return (
        <EmptyHome
          title="할 일을 불러오지 못했어요"
          description={getApiErrorMessage(error, "잠시 후 다시 시도해 주세요")}
          actionLabel="다시 시도"
          onAction={() => refetch()}
        />
      );
    }

    if (!data.hasShips) {
      return (
        <EmptyHome
          title="나룻배를 띄워보세요"
          description={"조각비책으로 기획을 먼저 검토하거나,\n정해 둔 굿즈를 바로 등록할 수 있어요"}
          actionLabel="공방으로 가기"
          onAction={goStudio}
        />
      );
    }

    const { payingShip, shipping } = data;
    const proposals = newProposals.count > 0 ? newProposals : undefined;
    const hasTodo = Boolean(payingShip || shipping || proposals);

    if (!hasTodo) {
      return (
        <View className="flex-1">
          <Text className="px-5 pt-[19px] text-[13px] text-sub">{todayLabel()}</Text>
          <EmptyHome
            title="오늘 할 일이 없어요. 다른 기획을 해보세요"
            description="조각비책을 통해 다른 아이템을 제작해보세요"
            actionLabel="조각비책으로 가기"
            onAction={goGuide}
          />
        </View>
      );
    }

    return (
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}>
        <View className="px-5 pt-[19px]">
          <Text className="text-[13px] text-sub">{todayLabel()}</Text>
          <Text className="font-bold text-[22px] leading-[31px]">오늘 할 일</Text>
        </View>
        {payingShip && (
          <View className="mt-[7px] px-[9px]">
            <PayingShipScroll
              ship={payingShip}
              onPress={() => router.push(`/artist/ship/${payingShip.id}`)}
            />
          </View>
        )}
        <View className="mt-5 gap-3 px-5">
          {shipping && (
            <TodoCard
              Icon={TodoShipIcon}
              tone="navy"
              tag="발송 차례"
              title={t("{{country}} 배를 보낼 차례예요", { country: t(shipping.countryLabel) })}
              description={shipping.title}
              onPress={() => router.push(`/artist/ship/${shipping.id}/shipping`)}
            />
          )}
          {proposals && (
            <TodoCard
              Icon={TodoProposalIcon}
              tone="terra"
              tag="새 제안"
              title={t("새 제안 {{n}}건", { n: proposals.count })}
              description={proposals.breakdown}
              onPress={() => router.push("/artist/studio?tab=proposals")}
            />
          )}
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader showCountry={false} notificationCount={unreadCount} />
      {renderBody()}
    </SafeAreaView>
  );
}
