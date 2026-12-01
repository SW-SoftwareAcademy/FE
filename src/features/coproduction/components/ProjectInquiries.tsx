import { Pressable, View } from "react-native";
import InquiryList from "@/features/coproduction/components/InquiryList";
import useInquiriesQuery from "@/features/coproduction/hooks/useInquiriesQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";

interface ProjectInquiriesProps {
  projectId: string;
  artistName: string;
}

// 상세 화면 문의 탭: 서버 문의 목록을 페이지 단위로 더 불러온다
export default function ProjectInquiries({ projectId, artistName }: ProjectInquiriesProps) {
  const {
    data,
    error,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInquiriesQuery(projectId, artistName);

  if (isPending) {
    return (
      <View className="gap-3 px-5 pt-6">
        <Skeleton width={120} height={18} />
        <Skeleton height={64} radius={12} />
        <Skeleton height={64} radius={12} />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="items-center px-5 pt-10">
        <Text className="text-[14px] text-sub">
          {getApiErrorMessage(error, "문의를 불러오지 못했어요")}
        </Text>
        <Pressable onPress={() => refetch()} className="mt-3" hitSlop={8}>
          <Text className="font-medium text-[13px] text-navy underline">다시 시도</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <InquiryList
      inquiries={data.inquiries}
      projectId={projectId}
      totalCount={data.totalCount}
      footer={
        hasNextPage ? (
          <Pressable
            onPress={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="mb-4 h-11 items-center justify-center rounded-xl border border-line bg-card"
          >
            <Text className="font-medium text-[14px]">
              {isFetchingNextPage ? "불러오는 중" : "문의 더 보기"}
            </Text>
          </Pressable>
        ) : null
      }
    />
  );
}
