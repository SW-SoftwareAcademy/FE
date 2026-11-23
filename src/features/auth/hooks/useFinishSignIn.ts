import { router, useLocalSearchParams } from "expo-router";
import { syncArtistStatus } from "@/features/auth/lib/syncArtistStatus";
import { type SessionUser, useSessionStore } from "@/shared/stores/sessionStore";

export default function useFinishSignIn() {
  const { back } = useLocalSearchParams<{ back?: string }>();
  const signIn = useSessionStore((state) => state.signIn);

  return (user: SessionUser) => {
    signIn(user);
    syncArtistStatus(user);
    if (back === "1" && router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/auth/welcome");
  };
}
