import { useLocalSearchParams } from "expo-router";
import MyActivity from "@/screens/MyActivity/MyActivity";

export default function MyActivityRoute() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();

  return <MyActivity key={tab ?? "responses"} />;
}
