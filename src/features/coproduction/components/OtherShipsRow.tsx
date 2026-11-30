import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import useCoproductionsQuery from "@/features/coproduction/hooks/useCoproductionsQuery";
import { amountProgress } from "@/features/coproduction/lib/status";
import type { CoproductionSummary } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

function OtherShipCard({ item }: { item: CoproductionSummary }) {
  const t = useT();
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/coproductions/[coproductionId]",
          params: { coproductionId: item.id },
        })
      }
      className="w-[200px] overflow-hidden rounded-[14px] border border-line bg-card"
    >
      <Image
        source={item.image}
        contentFit={item.imageFit}
        style={{ width: "100%", height: 104, backgroundColor: colors.tint }}
      />
      <View className="px-3 pb-4 pt-3">
        <Text className="font-bold text-[13px]" numberOfLines={1}>
          {item.title}
        </Text>
        <Text className="mt-1.5 font-medium text-[12px] text-navy">
          {t("{{rate}}% · 마감 D-{{n}}", { rate: amountProgress(item).rate, n: item.daysLeft })}
        </Text>
      </View>
    </Pressable>
  );
}

interface OtherShipsRowProps {
  artistId: string;
  artistName: string;
  excludeId: string;
}

// 작가 ID 로 고르고, 없을 때만(예전 응답) 작가 이름으로 고른다
const isSameArtist = (other: CoproductionSummary, artistId: string, artistName: string) =>
  other.artistId ? other.artistId === artistId : other.artistName === artistName;

export default function OtherShipsRow({ artistId, artistName, excludeId }: OtherShipsRowProps) {
  const t = useT();
  const { data } = useCoproductionsQuery();
  const others = (data ?? []).filter(
    (other) => isSameArtist(other, artistId, artistName) && other.id !== excludeId,
  );

  if (others.length === 0) return null;

  return (
    <View>
      <Text className="px-5 font-bold text-[17px]">
        {t("{{name}} 작가의 다른 배", { name: artistName })}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingTop: 12 }}
      >
        {others.map((other) => (
          <OtherShipCard key={other.id} item={other} />
        ))}
      </ScrollView>
    </View>
  );
}
