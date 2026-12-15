import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { signInWithGoogle } from "@/features/auth/api/googleApi";
import useFinishSignIn from "@/features/auth/hooks/useFinishSignIn";
import type { Suspension } from "@/features/auth/lib/suspension";
import { useToastStore } from "@/shared/stores/toastStore";

export default function useGoogleSignIn() {
  const { back } = useLocalSearchParams<{ back?: string }>();
  const [checking, setChecking] = useState(false);
  const [suspension, setSuspension] = useState<Suspension>();
  const finish = useFinishSignIn();
  // 진행 중 다시 누르면 무시한다 (두 번째 계정 선택 창이 IN_PROGRESS 로 '취소' 안내를 띄우지 않게)
  const running = useRef(false);

  const start = async () => {
    if (running.current) return;
    running.current = true;
    setChecking(true);
    const result = await signInWithGoogle().finally(() => {
      running.current = false;
      setChecking(false);
    });

    if (result.ok) {
      finish(result.user);
      return;
    }
    if (result.reason === "signup") {
      router.push({
        pathname: "/auth/google",
        params: { email: result.email, signupToken: result.signupToken, back },
      });
      return;
    }
    // 사용자가 Google 계정 선택 창을 닫았으면 정상 취소로 안내한다 (로그인 API 는 부르지 않음)
    if (result.reason === "cancelled") {
      useToastStore.getState().show("Google 로그인을 취소했어요");
      return;
    }
    if (result.reason === "suspended") {
      setSuspension(result.suspension);
      return;
    }
    if (result.reason === "timeout") {
      useToastStore.getState().show("응답이 늦어지고 있어요 · 잠시 후 다시 시도해 주세요");
      return;
    }
    if (result.reason === "emailAccount") {
      useToastStore.getState().show("이메일로 가입한 계정이에요.\n이메일로 로그인해 주세요");
      return;
    }
    useToastStore
      .getState()
      .show(result.message || "Google 로그인에 실패했어요.\n다시 시도해 주세요");
  };

  return { checking, start, suspension, clearSuspension: () => setSuspension(undefined) };
}
