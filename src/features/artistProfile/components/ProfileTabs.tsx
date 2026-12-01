import type { ProfileTab } from "@/features/artistProfile/types";
import TopTabs from "@/shared/components/layout/TopTabs";

const TABS: { key: ProfileTab; label: string }[] = [
  { key: "posts", label: "게시물" },
  { key: "ships", label: "나룻배" },
  { key: "reviews", label: "탑승 후기" },
  { key: "about", label: "프로필" },
];

interface ProfileTabsProps {
  value: ProfileTab;
  onChange: (tab: ProfileTab) => void;
}

export default function ProfileTabs({ value, onChange }: ProfileTabsProps) {
  return <TopTabs tabs={TABS} activeKey={value} onChange={onChange} fill className="mt-[31px]" />;
}
