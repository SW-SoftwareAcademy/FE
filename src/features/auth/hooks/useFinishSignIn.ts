import { router, useLocalSearchParams } from "expo-router";
import { needsArtistApply, syncArtistStatus } from "@/features/auth/lib/syncArtistStatus";
import { isApprovedArtist, type SessionUser, useSessionStore } from "@/shared/stores/sessionStore";

export default function useFinishSignIn() {
  const { back } = useLocalSearchParams<{ back?: string }>();
  const signIn = useSessionStore((state) => state.signIn);

  return (user: SessionUser) => {
    signIn(user);
    syncArtistStatus(user);
    // 신청 이력이 없는 작가는 환영 화면 대신 작가 신청으로
    if (needsArtistApply(user)) {
      router.replace("/artist-apply");
      return;
    }
    // 승인된 작가는 보던 팬 화면으로 돌아가지 않고 환영 화면 → 작가 홈
    if (back === "1" && !isApprovedArtist(user) && router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/auth/welcome");
  };
}
