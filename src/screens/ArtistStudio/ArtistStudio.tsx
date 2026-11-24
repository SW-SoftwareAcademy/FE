import { router, useLocalSearchParams } from "expo-router";
import { Plus } from "lucide-react-native";
import { useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FilterIcon from "@/assets/icons/artist/studio/filter.svg";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import { filterStudioShips, type StudioMock } from "@/features/studio/api/studioApi";
import CreateShipSheet, { type CreateShipPath } from "@/features/studio/components/CreateShipSheet";
import ProposalRow from "@/features/studio/components/ProposalRow";
import ProposalSheet from "@/features/studio/components/ProposalSheet";
import RejectReasonSheet from "@/features/studio/components/RejectReasonSheet";
import StudioFilterSheet from "@/features/studio/components/StudioFilterSheet";
import StudioShipRow from "@/features/studio/components/StudioShipRow";
import {
  PROPOSAL_BOX_LABEL,
  STUDIO_SORT_LABEL,
  STUDIO_STATUS_LABEL,
} from "@/features/studio/constants";
import useStudioShipsQuery from "@/features/studio/hooks/useStudioShipsQuery";
import { registeredToShip, surveyToShip } from "@/features/studio/lib/surveyShip";
import { useShipRegisterStore } from "@/features/shipRegister/store/shipRegisterStore";
import { applyChangeToStudioShip } from "@/features/shipManage/lib/shipState";
import { useShipManageStore } from "@/features/shipManage/store/shipManageStore";
import { useArtistSurveys } from "@/features/artistSurvey/store/artistSurveyStore";
import {
  useProposalBoxStore,
  useReceivedProposals,
} from "@/features/studio/store/proposalBoxStore";
import {
  EMPTY_STUDIO_FILTER,
  type ProposalBoxStatus,
  type ReceivedProposal,
  type StudioFilter,
  type StudioSort,
} from "@/features/studio/types";
import MainHeader from "@/shared/components/layout/MainHeader";
import TopTabs from "@/shared/components/layout/TopTabs";
import Chip from "@/shared/components/ui/Chip";
import SearchInput from "@/shared/components/ui/SearchInput";
import Skeleton from "@/shared/components/ui/Skeleton";
import SortMenu from "@/shared/components/ui/SortMenu";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

type StudioTab = "ships" | "proposals";

const PROPOSAL_STATUSES: ProposalBoxStatus[] = ["new", "accepted", "rejected"];

function EmptyMessage({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="flex-1 items-center justify-center px-5 pb-20">
      <Text className="text-center font-medium text-[17px]">{title}</Text>
      <Text className="mt-1.5 text-center text-[14px] leading-[22px] text-sub">{description}</Text>
      {actionLabel && (
        <Pressable onPress={onAction} className="mt-5" hitSlop={8} accessibilityRole="link">
          <Text className="font-medium text-[14px] text-navy">{actionLabel} ›</Text>
        </Pressable>
      )}
    </View>
  );
}

function Separator() {
  return <View className="h-px bg-line" />;
}

export default function ArtistStudio() {
  const params = useLocalSearchParams<{ tab?: StudioTab; mock?: StudioMock }>();
  const [tab, setTab] = useState<StudioTab>(params.tab === "proposals" ? "proposals" : "ships");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<StudioSort>("newest");
  const [filter, setFilter] = useState<StudioFilter>(EMPTY_STUDIO_FILTER);
  const [filterOpen, setFilterOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [boxStatus, setBoxStatus] = useState<ProposalBoxStatus>("new");
  const [openedProposal, setOpenedProposal] = useState<ReceivedProposal | null>(null);
  const [rejecting, setRejecting] = useState<ReceivedProposal | null>(null);

  const unreadCount = useUnreadNotificationCount();
  const showToast = useToastStore((state) => state.show);
  const { data: fixedShips, isPending } = useStudioShipsQuery(params.mock);
  const surveys = useArtistSurveys();
  const registered = useShipRegisterStore((state) => state.registered);
  const shipChanges = useShipManageStore((state) => state.changes);
  const ships = useMemo(
    () =>
      fixedShips && params.mock !== "empty"
        ? [
            ...registered
              .map(registeredToShip)
              .map((ship) => applyChangeToStudioShip(ship, shipChanges[ship.id])),
            ...surveys
              .filter((survey) => survey.status !== "cancelled" && survey.status !== "converted")
              .map(surveyToShip),
            ...fixedShips.map((ship) => applyChangeToStudioShip(ship, shipChanges[ship.id])),
          ]
        : fixedShips,
    [fixedShips, surveys, registered, shipChanges, params.mock],
  );
  const allProposals = useReceivedProposals();
  const proposals = useMemo(
    () => (params.mock === "empty" ? [] : allProposals),
    [params.mock, allProposals],
  );
  const accept = useProposalBoxStore((state) => state.accept);
  const reject = useProposalBoxStore((state) => state.reject);

  const [paramTab, setParamTab] = useState(params.tab);
  if (paramTab !== params.tab) {
    setParamTab(params.tab);
    if (params.tab === "proposals" || params.tab === "ships") setTab(params.tab);
  }

  const visibleShips = useMemo(
    () => filterStudioShips(ships ?? [], { query, filter, sort }),
    [ships, query, filter, sort],
  );
  const boxCounts = useMemo(
    () =>
      Object.fromEntries(
        PROPOSAL_STATUSES.map((status) => [
          status,
          proposals.filter((proposal) => proposal.status === status).length,
        ]),
      ) as Record<ProposalBoxStatus, number>,
    [proposals],
  );
  const boxProposals = proposals.filter((proposal) => proposal.status === boxStatus);

  const filterChips = [
    ...filter.statuses.map((status) => ({
      key: `status-${status}`,
      label: STUDIO_STATUS_LABEL[status],
      remove: () =>
        setFilter((prev) => ({ ...prev, statuses: prev.statuses.filter((s) => s !== status) })),
    })),
    ...filter.goodsTypes.map((type) => ({
      key: `goods-${type}`,
      label: GOODS_TYPE_LABEL[type],
      remove: () =>
        setFilter((prev) => ({ ...prev, goodsTypes: prev.goodsTypes.filter((g) => g !== type) })),
    })),
  ];
  const filterActive = filterChips.length > 0;

  const onSelectCreate = (path: CreateShipPath) => {
    setCreateOpen(false);
    if (path === "guide") router.push("/artist/plan/new");
    else if (path === "survey") router.push("/artist/survey/new");
    else router.push("/artist/ship/new");
  };

  const openSurveyFrom = (proposalId: string) =>
    router.push({ pathname: "/artist/survey/new", params: { proposalId } });

  const renderShips = () => {
    if (isPending) {
      return (
        <View className="gap-6 px-5 pt-5">
          {[0, 1, 2].map((key) => (
            <View key={key} className="flex-row items-center gap-4">
              <Skeleton width={72} height={72} radius={10} />
              <View className="flex-1 gap-2">
                <Skeleton width={60} height={18} />
                <Skeleton width="70%" height={18} />
                <Skeleton height={4} />
              </View>
            </View>
          ))}
        </View>
      );
    }

    if ((ships ?? []).length === 0) {
      return (
        <EmptyMessage
          title="아직 띄운 나룻배가 없어요"
          description={"조각비책으로 기획을 먼저 검토하거나,\n정해 둔 굿즈를 바로 등록할 수 있어요"}
        />
      );
    }

    return (
      <>
        <View className="flex-row items-center gap-2 px-5 pt-3">
          <View className="flex-1">
            <SearchInput
              value={query}
              onChangeText={setQuery}
              placeholder="공동제작 이름으로 찾기"
              active={query.length > 0}
            />
          </View>
          <Pressable
            onPress={() => setFilterOpen(true)}
            className={`h-[45px] w-12 items-center justify-center rounded-xl border ${filterActive ? "border-navy bg-navy" : "border-line bg-card"}`}
            accessibilityRole="button"
            accessibilityLabel={filterActive ? "필터 적용됨" : "필터"}
          >
            <FilterIcon width={22} height={22} color={filterActive ? "#FFFFFF" : colors.ink} />
            {filterActive && (
              <View className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-coral" />
            )}
          </Pressable>
        </View>
        <View className="h-11 flex-row items-center justify-between px-5">
          <Text className="font-bold text-[13px] text-sub">전체 {visibleShips.length}개</Text>
          <SortMenu value={sort} labels={STUDIO_SORT_LABEL} onChange={setSort} bold />
        </View>
        {filterActive && (
          <View className="flex-row items-center justify-between px-5 pb-2">
            <View className="flex-1 flex-row flex-wrap gap-2">
              {filterChips.map((chip) => (
                <Chip key={chip.key} label={chip.label} onRemove={chip.remove} />
              ))}
            </View>
            <Pressable onPress={() => setFilter(EMPTY_STUDIO_FILTER)} hitSlop={8} className="ml-3">
              <Text className="font-bold text-[13px] text-navy">초기화</Text>
            </Pressable>
          </View>
        )}
        <FlatList
          data={visibleShips}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <StudioShipRow
              ship={item}
              onPressDetail={() =>
                item.surveyId
                  ? router.push(`/artist/survey/${item.surveyId}`)
                  : router.push(`/artist/ship/${item.id}`)
              }
            />
          )}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: TAB_BAR_HEIGHT + 80 }}
          ListEmptyComponent={
            <Text className="mt-16 text-center text-[14px] text-sub">
              조건에 맞는 공동제작이 없어요
            </Text>
          }
        />
      </>
    );
  };

  const renderProposals = () => (
    <>
      <View className="flex-row gap-2 px-5 pt-4">
        {PROPOSAL_STATUSES.map((status) => (
          <Chip
            key={status}
            label={`${PROPOSAL_BOX_LABEL[status]} ${boxCounts[status]}`}
            selected={boxStatus === status}
            onPress={() => setBoxStatus(status)}
          />
        ))}
      </View>
      {proposals.length === 0 ? (
        <EmptyMessage
          title="아직 받은 제안이 없어요"
          description="팬이 내 작가 페이지에서 굿즈를 제안할 수 있어요"
          actionLabel="내 작가 페이지 보기"
          onAction={() => router.push("/artist/account")}
        />
      ) : (
        <FlatList
          data={boxProposals}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProposalRow proposal={item} onPressDetail={() => setOpenedProposal(item)} />
          )}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingTop: 8,
            paddingBottom: TAB_BAR_HEIGHT + 24,
          }}
          ListEmptyComponent={
            <Text className="mt-16 text-center text-[14px] text-sub">
              {PROPOSAL_BOX_LABEL[boxStatus]}이 비어 있어요
            </Text>
          }
        />
      )}
    </>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader showCountry={false} notificationCount={unreadCount} />
      <TopTabs
        tabs={[
          { key: "ships", label: "내 공방" },
          { key: "proposals", label: "건의소", badge: boxCounts.new },
        ]}
        activeKey={tab}
        onChange={setTab}
      />
      {tab === "ships" ? renderShips() : renderProposals()}

      {tab === "ships" && (
        <Pressable
          onPress={() => setCreateOpen(true)}
          className="absolute right-5 h-[45px] flex-row items-center gap-1 rounded-full bg-navy pl-3.5 pr-4"
          style={{
            bottom: TAB_BAR_HEIGHT - 10,
            shadowColor: "#000",
            shadowOpacity: 0.25,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 4 },
            elevation: 4,
          }}
          accessibilityRole="button"
        >
          <Plus size={24} color="#FFFFFF" />
          <Text className="font-bold text-[16px] text-white">새로 만들기</Text>
        </Pressable>
      )}

      <StudioFilterSheet
        key={filterOpen ? "open" : "closed"}
        visible={filterOpen}
        value={filter}
        ships={ships ?? []}
        onClose={() => setFilterOpen(false)}
        onApply={setFilter}
      />
      <CreateShipSheet
        visible={createOpen}
        onClose={() => setCreateOpen(false)}
        onSelect={onSelectCreate}
      />
      <ProposalSheet
        proposal={openedProposal}
        onClose={() => setOpenedProposal(null)}
        onAccept={(proposal) => {
          accept(proposal.id);
          setOpenedProposal(null);
          showToast("제안을 수락했어요");
          openSurveyFrom(proposal.id);
        }}
        onOpenSurvey={(proposal) => {
          setOpenedProposal(null);
          openSurveyFrom(proposal.id);
        }}
        onPlan={(proposal) => {
          setOpenedProposal(null);
          router.push({ pathname: "/artist/plan/new", params: { proposalId: proposal.id } });
        }}
        onReject={(proposal) => {
          setOpenedProposal(null);
          setRejecting(proposal);
        }}
      />
      <RejectReasonSheet
        visible={rejecting !== null}
        onClose={() => setRejecting(null)}
        onConfirm={(reason) => {
          if (rejecting) reject(rejecting.id, reason);
          setRejecting(null);
          showToast("제안을 반려했어요");
        }}
      />
    </SafeAreaView>
  );
}
