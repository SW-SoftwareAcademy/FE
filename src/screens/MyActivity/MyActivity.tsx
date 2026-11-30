import { type Href, router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type {
  MyProposal,
  MySurveyResponse,
  ProposalStatus,
  ResponseStatus,
} from "@/features/mypage/types";
import StatusChip from "@/features/mypage/components/StatusChip";
import useMyActivity from "@/features/mypage/hooks/useMyActivity";
import BackHeader from "@/shared/components/layout/BackHeader";
import TopTabs from "@/shared/components/layout/TopTabs";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { colors } from "@/shared/theme/colors";

type TabKey = "responses" | "proposals";

const PROPOSAL_STATUS: Record<ProposalStatus, { label: string; positive: boolean }> = {
  pending: { label: "작가님이 보고 있어요", positive: false },
  coproduction: { label: "공동제작으로 열렸어요", positive: true },
  survey: { label: "수요조사가 열렸어요", positive: true },
  declined: { label: "이번엔 어려워요", positive: false },
};

const RESPONSE_STATUS: Record<ResponseStatus, { label: string; positive: boolean }> = {
  open: { label: "응답 받는 중", positive: true },
  coproduction: { label: "공동제작으로 열렸어요", positive: true },
  dropped: { label: "진행하지 않아요", positive: false },
};

const coproductionHref = (id: string): Href => ({
  pathname: "/coproductions/[coproductionId]",
  params: { coproductionId: id },
});

const surveyHref = (id: string): Href => ({
  pathname: "/surveys/[surveyId]",
  params: { surveyId: id },
});

interface ActivityItemProps {
  meta: string;
  date: string;
  title: string;
  status: { label: string; positive: boolean };
  action?: { label: string; href: Href };
  note?: string;
}

function ActivityItem({ meta, date, title, status, action, note }: ActivityItemProps) {
  return (
    <View className="border-b border-line py-5">
      <View className="flex-row items-center justify-between">
        <Text className="text-[12px] text-sub">{meta}</Text>
        <Text className="text-[12px] text-sub">{date}</Text>
      </View>
      <Text className="mt-1.5 font-bold text-[16px]">{title}</Text>
      <View className="mt-4 flex-row items-center justify-between">
        <StatusChip label={status.label} positive={status.positive} />
        {action && (
          <Pressable
            onPress={() => router.push(action.href)}
            className="flex-row items-center gap-0.5"
            hitSlop={8}
          >
            <Text className="font-medium text-[13px] text-navy">{action.label}</Text>
            <ChevronRight size={14} color={colors.navy} />
          </Pressable>
        )}
      </View>
      {note && <Text className="mt-2 text-[12px]">{note}</Text>}
    </View>
  );
}

const proposalAction = (proposal: MyProposal) => {
  if (!proposal.targetId) return undefined;
  if (proposal.status === "coproduction") {
    return { label: "탑승하러 가기", href: coproductionHref(proposal.targetId) };
  }
  if (proposal.status === "survey") {
    return { label: "응답하러 가기", href: surveyHref(proposal.targetId) };
  }
  return undefined;
};

const responseAction = (response: MySurveyResponse) => {
  if (response.status === "open" && !response.closed) {
    return { label: "바꾸기", href: surveyHref(response.surveyId) };
  }
  if (response.status === "coproduction" && response.targetId) {
    return { label: "탑승하러 가기", href: coproductionHref(response.targetId) };
  }
  return undefined;
};

function EmptyList({ message }: { message: string }) {
  return <Text className="pt-20 text-center text-[13px] text-sub">{message}</Text>;
}

const LIST_STYLE = { paddingHorizontal: 20, paddingBottom: 32 };

function ListFooter({ loading }: { loading: boolean }) {
  return loading ? <ActivityIndicator className="py-4" color={colors.sub} /> : null;
}

export default function MyActivity() {
  const t = useT();
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<TabKey>(tabParam === "proposals" ? "proposals" : "responses");
  const { proposals, responses } = useMyActivity();
  const tabs = [
    { key: "responses", label: t("응답 {{n}}", { n: responses.data?.total ?? 0 }) },
    { key: "proposals", label: t("제안 {{n}}", { n: proposals.data?.total ?? 0 }) },
  ] as const;
  const current = tab === "responses" ? responses : proposals;

  const loadMore = () => {
    if (current.hasNextPage && !current.isFetchingNextPage) current.fetchNextPage();
  };

  const renderEmpty = (message: string) =>
    current.isPending ? (
      <ActivityIndicator className="pt-20" color={colors.sub} />
    ) : current.isError ? (
      <QueryErrorView error={current.error} onRetry={() => current.refetch()} />
    ) : (
      <EmptyList message={message} />
    );

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="내 제안·응답" />
      <TopTabs tabs={tabs} activeKey={tab} onChange={setTab} />
      <View className="h-px bg-line" />
      {tab === "responses" ? (
        <FlatList
          data={responses.data?.items ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={LIST_STYLE}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={renderEmpty("아직 응답한 수요조사가 없어요")}
          ListFooterComponent={<ListFooter loading={responses.isFetchingNextPage} />}
          renderItem={({ item: response }) => (
            <ActivityItem
              meta={t("{{name}} 작가 · {{kind}}", {
                name: response.artistName,
                kind: t(response.kindLabel),
              })}
              date={response.respondedAt}
              title={t("{{title}} · 내 응답 {{n}}개", {
                title: response.title,
                n: response.quantity,
              })}
              status={RESPONSE_STATUS[response.status]}
              action={responseAction(response)}
            />
          )}
        />
      ) : (
        <FlatList
          data={proposals.data?.items ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={LIST_STYLE}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={renderEmpty("아직 보낸 굿즈 제안이 없어요")}
          ListFooterComponent={<ListFooter loading={proposals.isFetchingNextPage} />}
          renderItem={({ item: proposal }) => (
            <ActivityItem
              meta={t("{{name}} 작가님께 · {{goods}}", {
                name: proposal.artistName,
                goods: t(proposal.goodsLabel),
              })}
              date={proposal.sentAt}
              title={proposal.title}
              status={PROPOSAL_STATUS[proposal.status]}
              action={proposalAction(proposal)}
              note={
                proposal.reply ? t("작가 답변 · {{reply}}", { reply: proposal.reply }) : undefined
              }
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
