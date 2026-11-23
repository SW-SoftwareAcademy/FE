import { router } from "expo-router";
import LoginRequiredSheet from "@/features/auth/components/LoginRequiredSheet";
import { useLoginGateStore } from "@/features/auth/store/loginGateStore";

export default function LoginGateHost() {
  const { title, close } = useLoginGateStore();

  return (
    <LoginRequiredSheet
      visible={title !== undefined}
      title={title}
      onClose={close}
      onLogin={() => {
        close();
        router.push({ pathname: "/auth/login", params: { back: "1" } });
      }}
      onSignUp={() => {
        close();
        router.push({ pathname: "/auth/signup", params: { back: "1" } });
      }}
    />
  );
}
