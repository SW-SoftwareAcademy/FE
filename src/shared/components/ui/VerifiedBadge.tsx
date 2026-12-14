import VerifiedBadgeIcon from "@/assets/icons/common/verified-badge.svg";
import { useT } from "@/shared/i18n";

export default function VerifiedBadge({ size = 14 }: { size?: number }) {
  const t = useT();
  return <VerifiedBadgeIcon width={size} height={size} accessibilityLabel={t("인증 작가")} />;
}
