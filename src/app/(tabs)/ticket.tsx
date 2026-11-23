import { useLocalSearchParams } from "expo-router";
import MyTickets from "@/screens/MyTickets/MyTickets";

export default function TicketRoute() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();

  return <MyTickets key={tab ?? "active"} />;
}
