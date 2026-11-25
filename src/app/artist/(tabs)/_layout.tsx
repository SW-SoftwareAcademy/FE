import { Tabs } from "expo-router";
import NavAccountIcon from "@/assets/icons/common/nav-artist-account.svg";
import NavGuideIcon from "@/assets/icons/common/nav-artist-guide.svg";
import NavHomeIcon from "@/assets/icons/common/nav-artist-home.svg";
import NavStudioIcon from "@/assets/icons/common/nav-artist-studio.svg";
import { useNewProposalSummary } from "@/features/studio/hooks/useReceivedProposals";
import TabBar, { type TabItems } from "@/shared/components/layout/TabBar";

const ARTIST_TAB_ITEMS: TabItems = {
  index: { label: "홈", Icon: NavHomeIcon, width: 25, height: 26 },
  studio: { label: "공방", Icon: NavStudioIcon, width: 28, height: 26 },
  guide: { label: "조각비책", Icon: NavGuideIcon, width: 26, height: 24 },
  account: { label: "내 계정", Icon: NavAccountIcon, width: 24, height: 26 },
};

export default function ArtistTabsLayout() {
  const newProposals = useNewProposalSummary();

  return (
    <Tabs
      tabBar={(props) => (
        <TabBar {...props} items={ARTIST_TAB_ITEMS} badges={{ studio: newProposals.count }} />
      )}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="studio" />
      <Tabs.Screen name="guide" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}
