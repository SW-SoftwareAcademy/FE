import { router } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useOwnerProfile, { channelKindLabel } from "@/features/artistAccount/hooks/useOwnerProfile";
import { useSettlements } from "@/features/artistAccount/hooks/useSettlements";
import { useWaitingInquiryCount } from "@/features/artistInquiry/hooks/useReceivedInquiries";
import { goGuestHome } from "@/features/auth/lib/goGuestHome";
import { logout } from "@/features/auth/lib/session";
import { MenuRow, MenuSection } from "@/features/mypage/components/MenuRow";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";
import { useT } from "@/shared/i18n";

export default function ArtistMenu() {
  const showToast = useToastStore((state) => state.show);
  const t = useT();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { waitingAmount: waiting } = useSettlements();
  const waitingInquiries = useWaitingInquiryCount();
  // 연락 채널은 내 계정·연락 채널 화면과 같은 작가 프로필 값
  const { owner } = useOwnerProfile();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="메뉴" />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <MenuSection title="작가 활동">
          <MenuRow
            label="판매 · 정산"
            value={t("정산 대기 {{amount}}", { amount: formatWon(waiting) })}
            onPress={() => router.push("/artist/settlement")}
          />
          <MenuRow
            label="받은 문의"
            value={waitingInquiries > 0 ? t("답변 대기 {{n}}", { n: waitingInquiries }) : undefined}
            onPress={() => router.push("/artist/inquiries")}
          />
          <MenuRow
            label="연락 채널"
            value={channelKindLabel(owner?.channelUrl ?? "")}
            onPress={() => router.push("/artist/channel")}
          />
          <MenuRow
            label="작가 인증 정보"
            value="인증됨"
            onPress={() => router.push("/artist/verification")}
          />
        </MenuSection>
        <MenuSection title="계정">
          <MenuRow label="결제 수단" onPress={() => router.push("/payment-methods")} />
          <MenuRow label="알림 설정" onPress={() => router.push("/settings/notifications")} />
          <MenuRow label="국가 · 언어 · 통화" onPress={() => router.push("/settings/region")} />
          <MenuRow label="고객센터" onPress={() => router.push("/support")} />
          <MenuRow label="로그아웃" onPress={() => setLogoutOpen(true)} />
        </MenuSection>
      </ScrollView>
      <ConfirmDialog
        visible={logoutOpen}
        title="로그아웃할까요?"
        confirmLabel="로그아웃"
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => {
          setLogoutOpen(false);
          logout();
          showToast("로그아웃했어요");
          goGuestHome();
        }}
      />
    </SafeAreaView>
  );
}
