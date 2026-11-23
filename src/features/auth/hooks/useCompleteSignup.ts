import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { signup, type SignupInput } from "@/features/auth/api/authApi";
import type { TermKey } from "@/features/auth/components/TermsAgreement";
import { useSettingsStore } from "@/features/settings/store/settingsStore";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

export default function useCompleteSignup() {
  const { fail } = useLocalSearchParams<{ fail?: string }>();
  const failOnce = useRef(fail === "1");
  const [loading, setLoading] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);
  const signIn = useSessionStore((state) => state.signIn);

  const complete = async (input: SignupInput, agreed: TermKey[]) => {
    setLoading(true);
    const result = await signup(input, failOnce.current);
    failOnce.current = false;
    setLoading(false);

    if (!result.ok) {
      if (result.reason === "taken") setEmailTaken(true);
      else useToastStore.getState().show("가입하지 못했어요. 잠시 후 다시 시도해 주세요");
      return;
    }
    if (agreed.includes("marketing")) useSettingsStore.getState().setAlert("marketing", true);
    signIn(result.user);
    router.replace("/auth/done");
  };

  return { complete, loading, emailTaken, clearEmailTaken: () => setEmailTaken(false) };
}
