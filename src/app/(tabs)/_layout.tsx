import { Tabs } from "expo-router";
import TabBar from "@/shared/components/layout/TabBar";

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="(main)" />
      <Tabs.Screen name="coproduction" />
      <Tabs.Screen name="ticket" />
      <Tabs.Screen name="mypage" />
    </Tabs>
  );
}
