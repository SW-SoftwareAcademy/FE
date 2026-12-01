import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ReceivedInquiryRow from "@/features/artistInquiry/components/ReceivedInquiryRow";
import { useReceivedInquiries } from "@/features/artistInquiry/hooks/useReceivedInquiries";
import {
  INQUIRY_FILTER_LABEL,
  INQUIRY_FILTERS,
  type InquiryFilter,
} from "@/features/artistInquiry/lib/receivedInquiry";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import EmptyState from "@/shared/components/ui/EmptyState";
import Skeleton from "@/shared/components/ui/Skeleton";
import { useT } from "@/shared/i18n";
import { colors } from "@/shared/theme/colors";

const emptyTiger = require("@/assets/images/main/news/empty-tiger.webp");

function Separator() {
  return <View className="h-px bg-line" />;
}

export default function ArtistInquiries() {
  const t = useT();
  const [filter, setFilter] = useState<InquiryFilter>("all");
  const query = useReceivedInquiries(filter);
  const { inquiries, counts } = query;

  const renderBody = () => {
    if (query.isPending) {
      return (
        <View className="gap-6 px-5 pt-5">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} height={72} radius={10} />
          ))}
        </View>
      );
    }
    if (query.isError) {
      return (
        <View className="flex-1 justify-center pb-20">
          <EmptyState
            image={emptyTiger}
            imageWidth={130}
            imageHeight={130}
            title="문의를 불러오지 못했어요"
            description={getApiErrorMessage(query.error, "잠시 후 다시 시도해 주세요")}
            action={
              <Button
                label="다시 시도"
                variant="outline"
                className="h-11 rounded-full px-8"
                onPress={() => query.refetch()}
              />
            }
          />
        </View>
      );
    }
    return (
      <FlatList
        data={inquiries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ReceivedInquiryRow
            inquiry={item}
            onPress={() => router.push(`/artist/inquiries/${item.id}`)}
          />
        )}
        ItemSeparatorComponent={Separator}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 32 }}
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator className="py-4" color={colors.sub} />
          ) : undefined
        }
        ListEmptyComponent={
          <View className="pt-16">
            <EmptyState
              image={emptyTiger}
              imageWidth={130}
              imageHeight={130}
              title={
                filter === "waiting"
                  ? "답변할 문의가 없어요"
                  : filter === "answered"
                    ? "아직 답변한 문의가 없어요"
                    : "아직 받은 문의가 없어요"
              }
              description={
                filter === "all" ? "팬이 공동제작 상세에서 작가에게 문의할 수 있어요" : undefined
              }
            />
          </View>
        }
      />
    );
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title="받은 문의" />
      <View className="flex-row gap-2 px-5 pb-2 pt-2">
        {INQUIRY_FILTERS.map((key) => (
          <Chip
            key={key}
            label={`${t(INQUIRY_FILTER_LABEL[key])} ${counts[key]}`}
            selected={filter === key}
            onPress={() => setFilter(key)}
          />
        ))}
      </View>
      {renderBody()}
    </SafeAreaView>
  );
}
