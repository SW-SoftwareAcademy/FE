import { router } from "expo-router";
import { BadgeCheck, ChevronRight } from "lucide-react-native";
import { ActivityIndicator, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import { useGetMyArtistApplication } from "@/shared/api/generated/artist-application/artist-application";
import type { ArtistApplicationResponseRejection as Rejection } from "@/shared/api/generated/model";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function Approved() {
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="flex-1 justify-center px-5">
        <View className="items-center">
          <View className="h-[120px] w-[120px] items-center justify-center rounded-full bg-line">
            <BadgeCheck size={48} color={colors.navy} />
          </View>
          <Text className="mt-6 font-bold text-[20px]">인증 작가가 되었어요</Text>
          <Text className="mt-1.5 text-[13px] text-sub">
            이제 작가 모드에서 공동제작을 열 수 있어요
          </Text>
        </View>
        <View className="mt-10 rounded-xl bg-card px-5 py-4">
          <Text className="font-medium text-[14px]">
            마이페이지 위에서 팬·작가 모드를 바꿀 수 있어요
          </Text>
          <Text className="mt-1.5 text-[12px] text-sub">
            탑승한 뱃표는 팬 모드의 내 뱃표에 그대로 있어요
          </Text>
        </View>
      </View>
      <View className="px-5 pb-3">
        <Button label="작가 모드로 바꾸기" onPress={() => router.replace("/artist/switching")} />
      </View>
    </SafeAreaView>
  );
}

function Rejected({ reason, revoked = false }: { reason?: Rejection; revoked?: boolean }) {
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="작가 신청 결과" />
      <View className="flex-1 px-5 pt-6">
        <Text className="font-bold text-[22px]">
          {revoked ? "작가 승인이 취소됐어요" : "작가 신청이 반려됐어요"}
        </Text>
        <Text className="mt-1.5 text-[13px] text-sub">
          {revoked
            ? "승인이 취소된 계정은 다시 신청할 수 없어요 · 고객센터로 문의해 주세요"
            : "아래 내용을 고쳐서 다시 신청할 수 있어요"}
        </Text>
        {(reason?.title || reason?.description) && (
          <View className="mt-6 rounded-2xl bg-[#FBEAE6] px-5 py-4">
            {reason.title && <Text className="font-bold text-[15px]">{reason.title}</Text>}
            {reason.description && (
              <Text className="mt-2 text-[13px] leading-[20px]">{reason.description}</Text>
            )}
          </View>
        )}
        <Pressable
          onPress={() => useToastStore.getState().show("고객센터는 준비 중이에요")}
          className="mt-6 flex-row items-center gap-0.5 self-start"
        >
          <Text className="font-bold text-[13px] text-navy">고객센터에 문의하기</Text>
          <ChevronRight size={14} color={colors.navy} />
        </Pressable>
      </View>
      {!revoked && (
        <View className="px-5 pb-3">
          <Button label="다시 신청하기" onPress={() => router.replace("/artist-apply")} />
        </View>
      )}
    </SafeAreaView>
  );
}

export default function ArtistApplyResult() {
  const { data, isPending, isError, error, refetch } = useGetMyArtistApplication();
  // 승인 취소(REVOKED)는 회원 정보에만 있고, 다시 신청하면 서버가 403 을 준다 → 재신청 막기
  const revoked = useMyProfileQuery().data?.artistApply.revoked;

  if (revoked) return <Rejected revoked />;
  if (data?.status === "APPROVED") return <Approved />;
  if (data?.status === "REJECTED") return <Rejected reason={data.rejection} />;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="작가 신청 결과" />
      {isPending ? (
        <ActivityIndicator className="pt-20" color={colors.sub} />
      ) : isError ? (
        <QueryErrorView error={error} onRetry={() => refetch()} />
      ) : (
        <Text className="px-5 pt-10 text-center text-[14px] text-sub">
          작가 신청을 심사하고 있어요{"\n"}결과는 알림으로 알려 드려요
        </Text>
      )}
    </SafeAreaView>
  );
}
