import { useState } from "react";
import { Pressable, View } from "react-native";
import useArtistCountQuery from "@/features/artist/hooks/useArtistCountQuery";
import { ACTIVITY_LABEL, GENRE_LABEL, GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { EMPTY_ARTIST_FILTER, type ArtistFilter } from "@/features/artist/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

interface ArtistFilterSheetProps {
  visible: boolean;
  value: ArtistFilter;
  onClose: () => void;
  onApply: (filter: ArtistFilter) => void;
}

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

export default function ArtistFilterSheet({
  visible,
  value,
  onClose,
  onApply,
}: ArtistFilterSheetProps) {
  const t = useT();
  const [draft, setDraft] = useState<ArtistFilter>(value);
  const { data: count } = useArtistCountQuery(draft, visible);

  const sections = [
    {
      title: "장르",
      labels: GENRE_LABEL,
      selected: draft.genres,
      onToggle: (key: string) =>
        setDraft((prev) => ({
          ...prev,
          genres: toggle(prev.genres, key as ArtistFilter["genres"][number]),
        })),
    },
    {
      title: "활동 상태",
      labels: ACTIVITY_LABEL,
      selected: draft.activities,
      onToggle: (key: string) =>
        setDraft((prev) => ({
          ...prev,
          activities: toggle(prev.activities, key as ArtistFilter["activities"][number]),
        })),
    },
    {
      title: "굿즈 종류",
      labels: GOODS_TYPE_LABEL,
      selected: draft.goodsTypes,
      onToggle: (key: string) =>
        setDraft((prev) => ({
          ...prev,
          goodsTypes: toggle(prev.goodsTypes, key as ArtistFilter["goodsTypes"][number]),
        })),
    },
  ];

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-[18px]">필터</Text>
        <Pressable onPress={() => setDraft(EMPTY_ARTIST_FILTER)} hitSlop={8}>
          <Text className="font-medium text-[15px] text-navy">초기화</Text>
        </Pressable>
      </View>
      {sections.map((section) => (
        <View key={section.title} className="mt-6">
          <Text className="font-bold text-[15px]">{section.title}</Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
            {Object.entries(section.labels).map(([key, label]) => (
              <Chip
                key={key}
                label={label}
                selected={(section.selected as string[]).includes(key)}
                onPress={() => section.onToggle(key)}
              />
            ))}
          </View>
        </View>
      ))}
      <Button
        label={count === undefined ? "작가 보기" : t("작가 {{count}}명 보기", { count })}
        className="mt-10"
        onPress={() => {
          onApply(draft);
          onClose();
        }}
      />
    </BottomSheet>
  );
}
