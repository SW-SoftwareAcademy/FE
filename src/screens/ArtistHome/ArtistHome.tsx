import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ArtistExplore from "@/screens/ArtistExplore/ArtistExplore";
import ArtistNews from "@/screens/ArtistNews/ArtistNews";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import MainHeader from "@/shared/components/layout/MainHeader";
import TopTabs from "@/shared/components/layout/TopTabs";

const TABS = [
  { key: "news", label: "소식" },
  { key: "explore", label: "작가 탐색" },
] as const;

type ArtistHomeTab = (typeof TABS)[number]["key"];

export default function ArtistHome() {
  const params = useLocalSearchParams<{ tab?: ArtistHomeTab }>();
  const [tab, setTab] = useState<ArtistHomeTab>(params.tab === "explore" ? "explore" : "news");
  const unreadCount = useUnreadNotificationCount();

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader
        notificationCount={unreadCount}
        onPressLogo={() => setTab("news")}
        onPressCountry={() => router.push("/mypage")}
        onPressSearch={() => setTab("explore")}
      />
      <TopTabs tabs={TABS} activeKey={tab} onChange={setTab} />
      <View className="flex-1">{tab === "news" ? <ArtistNews /> : <ArtistExplore />}</View>
    </SafeAreaView>
  );
}
