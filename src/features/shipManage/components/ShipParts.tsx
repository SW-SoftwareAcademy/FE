import { Image } from "expo-image";
import { Check, ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import type { Passenger } from "@/features/shipManage/types";
import { STUDIO_STATUS_LABEL, STUDIO_STATUS_TONE } from "@/features/studio/constants";
import type { StudioShipStatus } from "@/features/studio/types";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";
import type { ImageAsset } from "@/shared/types/image";
import { useT } from "@/shared/i18n";

export function ShipSummary({
  image,
  status,
  statusLabel,
  title,
  sub,
  children,
}: {
  image: ImageAsset;
  status: StudioShipStatus;
  statusLabel?: string;
  title: string;
  sub: string;
  // sub 아래 덧붙이는 줄 (나라별 참고 금액 등)
  children?: ReactNode;
}) {
  return (
    <View className="mt-3 flex-row items-center gap-3">
      <Image
        source={image}
        contentFit="cover"
        style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: colors.tint }}
      />
      <View className="flex-1">
        <Text
          className="font-medium text-[12px]"
          style={{ color: STUDIO_STATUS_TONE[status].text }}
        >
          {statusLabel ?? STUDIO_STATUS_LABEL[status]}
        </Text>
        <Text className="font-bold text-[16px]" numberOfLines={1}>
          {title}
        </Text>
        <Text className="text-[13px] text-sub" numberOfLines={1}>
          {sub}
        </Text>
        {children}
      </View>
    </View>
  );
}

export interface StatItem {
  label: string;
  value: string;
  accent?: boolean;
}

export function StatBox({ items }: { items: StatItem[] }) {
  return (
    <View className="mt-5 flex-row rounded-2xl bg-tint px-4 py-4">
      {items.map((item) => (
        <View key={item.label} className="flex-1">
          <Text className="text-[12px] text-sub">{item.label}</Text>
          <Text
            className={`mt-1 font-bold text-[18px] ${item.accent ? "text-terra" : "text-ink"}`}
            numberOfLines={1}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function ProgressBar({ value, color = colors.navy }: { value: number; color?: string }) {
  return (
    <View className="mt-4 h-1.5 overflow-hidden rounded-full bg-line">
      <View
        className="h-full rounded-full"
        style={{
          width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function PassengerRow({ passenger, showPaid }: { passenger: Passenger; showPaid: boolean }) {
  const t = useT();
  return (
    <View className="h-[68px] flex-row items-center justify-between">
      <View className="flex-1">
        <Text className="font-medium text-[15px]">{passenger.nickname}</Text>
        <Text className="mt-0.5 text-[13px] text-sub">
          {t("{{country}} · {{n}}개 · {{date}} 탑승", {
            country: t(COUNTRY_LABEL[passenger.country]),
            n: passenger.quantity,
            date: passenger.boardedAt,
          })}
        </Text>
      </View>
      {showPaid && (
        <Text className={`text-[13px] ${passenger.paid ? "text-sub" : "text-terra"}`}>
          {passenger.paid ? "결제 완료" : "결제 대기"}
        </Text>
      )}
    </View>
  );
}

export type PaidFilter = "all" | "waiting" | "paid";

export function PaidFilterChips({
  value,
  counts,
  onChange,
}: {
  value: PaidFilter;
  counts: Record<PaidFilter, number>;
  onChange: (value: PaidFilter) => void;
}) {
  const items: { key: PaidFilter; label: string }[] = [
    { key: "all", label: "전체" },
    { key: "waiting", label: "결제 대기" },
    { key: "paid", label: "결제 완료" },
  ];
  return (
    <View className="mt-3 flex-row gap-2">
      {items.map((item) => (
        <Chip
          key={item.key}
          label={`${item.label} ${counts[item.key]}`}
          selected={value === item.key}
          onPress={() => onChange(item.key)}
        />
      ))}
    </View>
  );
}

export type StepState = "done" | "current" | "locked";

export function ProductionStep({
  title,
  description,
  state,
  onPress,
}: {
  title: string;
  description: string;
  state: StepState;
  onPress?: () => void;
}) {
  const t = useT();
  const content: ReactNode = (
    <>
      <View className="mt-1 h-4 w-4 items-center justify-center">
        {state === "done" && (
          <View className="h-4 w-4 items-center justify-center rounded-full bg-navy">
            <Check size={10} color="#FFFFFF" strokeWidth={3} />
          </View>
        )}
        {state === "current" && <View className="h-4 w-4 rounded-full border-[3px] border-navy" />}
        {state === "locked" && <View className="h-3 w-3 rounded-full bg-line" />}
      </View>
      <View className="ml-3 flex-1">
        <Text className={`text-[15px] ${state === "locked" ? "text-sub" : "font-bold text-ink"}`}>
          {title}
        </Text>
        <Text className={`mt-0.5 text-[13px] ${state === "current" ? "text-navy" : "text-sub"}`}>
          {description}
        </Text>
      </View>
      {onPress && <ChevronRight size={20} color={colors.ink} />}
    </>
  );

  if (!onPress) return <View className="flex-row py-3.5">{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center py-3.5"
      accessibilityRole="button"
      accessibilityLabel={t(title)}
    >
      {content}
    </Pressable>
  );
}
