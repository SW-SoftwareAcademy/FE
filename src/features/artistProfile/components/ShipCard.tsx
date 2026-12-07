import { Image } from "expo-image";
import { router } from "expo-router";
import { Hammer, Sailboat } from "lucide-react-native";
import { Pressable, View } from "react-native";
import type { ArtistShip } from "@/features/artistProfile/types";
import { amountProgress } from "@/features/coproduction/lib/status";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const STATUS_LABEL: Partial<Record<ArtistShip["status"], string>> = {
  recruiting: "모집 중",
  paying: "결제 진행 중",
  producing: "제작 중",
};

export default function ShipCard({ ship }: { ship: ArtistShip }) {
  const t = useT();
  const isRecruiting = ship.status === "recruiting";
  // 목표 판정은 금액 기준이라 달성률로 막대를 채운다 (100% 넘으면 막대는 가득)
  const { funded, goal, rate } = amountProgress(ship);
  const progress = Math.min(1, rate / 100);
  const accent = isRecruiting ? colors.coral : colors.navy;
  const Icon = isRecruiting ? Sailboat : Hammer;
  const openDetail = () =>
    router.push({
      pathname: "/coproductions/[coproductionId]",
      params: { coproductionId: ship.id },
    });

  return (
    <View className="px-5 pb-10">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <Icon size={16} color={accent} />
          <Text className="font-medium text-[13px]" style={{ color: accent }}>
            {STATUS_LABEL[ship.status]}
          </Text>
        </View>
        <Text className="text-[12px] text-sub">{ship.deadlineLabel}</Text>
      </View>
      <Pressable onPress={openDetail}>
        <Image
          source={ship.image}
          style={{ width: "100%", height: 210, borderRadius: 12, marginTop: 12 }}
          contentFit="cover"
          transition={150}
        />
      </Pressable>
      <Text className="mt-3 font-bold text-[17px]">{ship.title}</Text>
      <Text className="mt-1 text-[14px]">
        {t("{{price}} · 목표 금액의 {{rate}}%가 모였어요", {
          price: ship.priceText ?? formatWon(ship.price),
          rate,
        })}
      </Text>
      <Text className="mt-1 font-medium text-[14px]">
        {t("{{funded}} / {{goal}} · {{country}} 배 {{count}}척", {
          funded: ship.fundedText ?? formatWon(funded),
          goal: ship.goalText ?? formatWon(goal),
          country: ship.countryLabel,
          count: ship.shipCount,
        })}
      </Text>
      <View className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <View
          className="h-full rounded-full"
          style={{ width: `${progress * 100}%`, backgroundColor: accent }}
        />
      </View>
      {isRecruiting && (
        <Pressable
          onPress={openDetail}
          className="mt-4 h-[52px] items-center justify-center rounded-xl border border-navy bg-card"
        >
          <Text className="font-bold text-[16px] text-navy">
            {ship.boardingNumber
              ? t("탑승 중 · No.{{n}}", { n: ship.boardingNumber })
              : t("탑승하기")}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
