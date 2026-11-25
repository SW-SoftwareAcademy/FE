import { router, useLocalSearchParams } from "expo-router";
import { needsArtistApply, syncArtistStatus } from "@/features/auth/lib/syncArtistStatus";
import { type SessionUser, useSessionStore } from "@/shared/stores/sessionStore";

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
    if (back === "1" && router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/auth/welcome");
  };
}
