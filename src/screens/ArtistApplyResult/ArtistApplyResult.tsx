import { router } from "expo-router";
import { BadgeCheck, ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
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
        <Button
          label="작가 모드로 바꾸기"
          onPress={() => useToastStore.getState().show("작가 모드는 작가 앱 작업 때 열려요")}
        />
      </View>
    </SafeAreaView>
  );
}

function Rejected({ reason }: { reason?: { title: string; body: string } }) {
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="작가 신청 결과" />
      <View className="flex-1 px-5 pt-6">
        <Text className="font-bold text-[22px]">작가 신청이 반려됐어요</Text>
        <Text className="mt-1.5 text-[13px] text-sub">
          아래 내용을 고쳐서 다시 신청할 수 있어요
        </Text>
        {reason && (
          <View className="mt-6 rounded-2xl bg-[#FBEAE6] px-5 py-4">
            <Text className="font-bold text-[15px]">{reason.title}</Text>
            <Text className="mt-2 text-[13px] leading-[20px]">{reason.body}</Text>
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
      <View className="px-5 pb-3">
        <Button label="다시 신청하기" onPress={() => router.replace("/artist-apply")} />
      </View>
    </SafeAreaView>
  );
}

export default function ArtistApplyResult() {
  const { status, rejectReason } = useArtistApplyStore();

  return status === "approved" ? <Approved /> : <Rejected reason={rejectReason} />;
}
