import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePayoutAccount } from "@/features/artistAccount/hooks/useSettlements";
import useOwnerProfile from "@/features/artistAccount/hooks/useOwnerProfile";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import VerifiedBadge from "@/shared/components/ui/VerifiedBadge";
import { useT } from "@/shared/i18n";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between py-3">
      <Text className="text-[14px] text-sub">{label}</Text>
      <Text className="font-medium text-[14px]">{value}</Text>
    </View>
  );
}

export default function ArtistVerification() {
  const t = useT();
  const { owner } = useOwnerProfile();
  // 인증 이름은 정산 계좌 예금주로 보여준다 (작가 인증 정보 API 없음)
  const { data: payout } = usePayoutAccount();
  const holder = payout?.bank?.holder ?? "";

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title="작가 인증 정보" />
      <View className="px-5 pt-4">
        <View className="flex-row items-center gap-2 rounded-2xl bg-tint px-4 py-4">
          <VerifiedBadge size={20} />
          <View className="flex-1">
            <Text className="font-bold text-[16px]">인증된 작가예요</Text>
            <Text className="mt-0.5 text-[13px] text-sub">팬에게 이름 옆 인증 배지가 보여요</Text>
          </View>
        </View>
        <View className="mt-4">
          <Row label="활동명" value={owner?.name ?? ""} />
          <Row label="인증 이름" value={holder} />
          <Row label="인증한 날" value="2026년 11월 6일" />
          <Row label="확인한 자료" value="포트폴리오 · SNS" />
        </View>
        <Text className="mt-4 text-[12px] leading-[18px] text-sub">
          {t(
            "인증 이름은 정산 받을 계좌의 예금주와 같아야 해요\n바꾸려면 고객센터에 문의해 주세요",
          )}
        </Text>
      </View>
    </SafeAreaView>
  );
}
