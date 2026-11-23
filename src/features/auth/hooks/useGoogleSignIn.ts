import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { signInWithGoogle } from "@/features/auth/api/authApi";
import useFinishSignIn from "@/features/auth/hooks/useFinishSignIn";
import { useToastStore } from "@/shared/stores/toastStore";

export default function useGoogleSignIn() {
  const { back } = useLocalSearchParams<{ back?: string }>();
  const [sheetVisible, setSheetVisible] = useState(false);
  const [checking, setChecking] = useState(false);
  const finish = useFinishSignIn();

  const select = async (email?: string) => {
    setSheetVisible(false);
    setChecking(true);
    const result = await signInWithGoogle(email);
    setChecking(false);

    if (result.ok) {
      finish(result.user);
      return;
    }
    if (result.reason === "new") {
      router.push({ pathname: "/auth/google", params: { email: result.email, back } });
      return;
    }
    useToastStore.getState().show("Google 로그인에 실패했어요.\n다시 시도해 주세요");
  };

  return {
    checking,
    open: () => setSheetVisible(true),
    sheet: { visible: sheetVisible, onClose: () => setSheetVisible(false), onSelect: select },
  };
}
