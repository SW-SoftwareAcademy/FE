import TopTabs from "@/shared/components/layout/TopTabs";

export type DetailTab = "story" | "reviews" | "inquiries";

const TABS: { key: DetailTab; label: string }[] = [
  { key: "story", label: "K-Story" },
  { key: "reviews", label: "탑승 후기" },
  { key: "inquiries", label: "문의" },
];

export default function DetailTabs({
  value,
  onChange,
}: {
  value: DetailTab;
  onChange: (tab: DetailTab) => void;
}) {
  return <TopTabs tabs={TABS} activeKey={value} onChange={onChange} fill />;
}
