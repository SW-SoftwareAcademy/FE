import Text from "@/shared/components/ui/Text";
import useCountryApprox from "@/shared/hooks/useCountryApprox";
import { useT } from "@/shared/i18n";

// 원화 금액 아래 작은 회색 줄: "일본 약 ¥1,343 · 미국 약 $8" (label 을 주면 "단가 · …").
// 환율이 없거나 금액이 0 이면 그리지 않는다
export default function CountryApprox({
  won,
  countries,
  label,
  className = "",
}: {
  won: number;
  countries: readonly string[];
  label?: string;
  className?: string;
}) {
  const t = useT();
  const approx = useCountryApprox();
  const line = approx(won, countries);
  if (!line) return null;
  return (
    <Text className={`text-[12px] leading-[18px] text-sub ${className}`}>
      {label ? `${t(label)} · ${line}` : line}
    </Text>
  );
}
