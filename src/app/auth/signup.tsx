import { useLocalSearchParams } from "expo-router";
import Signup from "@/screens/Signup/Signup";

export default function SignupRoute() {
  // 다른 화면에서 새로 들어올 때마다(entry 값이 바뀜) 가입 폼·단계를 1단계부터 다시 시작한다
  const { entry } = useLocalSearchParams<{ entry?: string }>();
  return <Signup key={entry} />;
}
