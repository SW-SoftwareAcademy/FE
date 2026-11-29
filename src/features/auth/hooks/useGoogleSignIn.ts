import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { signInWithGoogle } from "@/features/auth/api/googleApi";
import useFinishSignIn from "@/features/auth/hooks/useFinishSignIn";
import { useToastStore } from "@/shared/stores/toastStore";

export default function useGoogleSignIn() {
  const { back } = useLocalSearchParams<{ back?: string }>();
  const [checking, setChecking] = useState(false);
  const finish = useFinishSignIn();

  const start = async () => {
    setChecking(true);
    const result = await signInWithGoogle();
    setChecking(false);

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
    // 사용자가 Google 창을 닫았으면 아무 안내도 하지 않는다
    if (result.reason === "cancelled") return;
    if (result.reason === "emailAccount") {
      useToastStore.getState().show("이메일로 가입한 계정이에요.\n이메일로 로그인해 주세요");
      return;
    }
    useToastStore
      .getState()
      .show(result.message || "Google 로그인에 실패했어요.\n다시 시도해 주세요");
  };

  return { checking, start };
}
