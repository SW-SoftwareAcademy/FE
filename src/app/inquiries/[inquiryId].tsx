import { Redirect, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BackHeader from "@/shared/components/layout/BackHeader";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import { useGetMyProjectInquiry } from "@/shared/api/generated/project-inquiry/project-inquiry";
import { colors } from "@/shared/theme/colors";

// 작가 답변 알림(대상 = 작가 문의 id)을 눌렀을 때: 문의가 속한 공동제작의 작가 문의 대화로 보낸다
export default function InquiryRedirectRoute() {
  const { inquiryId } = useLocalSearchParams<{ inquiryId: string }>();
  const id = Number(inquiryId);
  const { data, error, isError, refetch } = useGetMyProjectInquiry(id, undefined, {
    query: { enabled: Number.isInteger(id) && id > 0 },
  });
  const projectId = data?.project?.projectId;

  if (projectId) {
    return (
      <Redirect
        href={{
          pathname: "/coproductions/[coproductionId]/inquiry",
          params: { coproductionId: String(projectId) },
        }}
      />
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="작가에게 문의" />
      {isError || (data && !projectId) ? (
        <QueryErrorView
          error={error}
          fallback="문의를 불러오지 못했어요"
          onRetry={() => refetch()}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.navy} />
        </View>
      )}
    </SafeAreaView>
  );
}
