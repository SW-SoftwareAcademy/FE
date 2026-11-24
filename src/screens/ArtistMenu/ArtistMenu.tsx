import { router } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SETTLEMENTS } from "@/features/artistAccount/api/artistAccountMock";
import { MenuRow, MenuSection } from "@/features/mypage/components/MenuRow";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import { formatWon } from "@/shared/lib/currency";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

export default function ArtistMenu() {
  const setLoggedIn = useSessionStore((state) => state.setLoggedIn);
  const showToast = useToastStore((state) => state.show);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const waiting = SETTLEMENTS.filter((item) => item.state === "waiting").reduce(
    (sum, item) => sum + (item.amount ?? 0),
    0,
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title="메뉴" />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <MenuSection title="작가 활동">
          <MenuRow
            label="판매 · 정산"
            value={`정산 대기 ${formatWon(waiting)}`}
            onPress={() => router.push("/artist/settlement")}
          />
          <MenuRow
            label="연락 채널"
            value="디스코드"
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
          <MenuRow label="고객센터" onPress={() => showToast("고객센터는 곧 열려요")} />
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
          setLoggedIn(false);
          showToast("로그아웃했어요");
          router.replace("/auth/login");
        }}
      />
    </SafeAreaView>
  );
}
