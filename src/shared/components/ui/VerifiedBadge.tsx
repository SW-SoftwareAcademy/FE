import VerifiedBadgeIcon from "@/assets/icons/common/verified-badge.svg";

export default function VerifiedBadge({ size = 14 }: { size?: number }) {
  return <VerifiedBadgeIcon width={size} height={size} accessibilityLabel="인증 작가" />;
}
