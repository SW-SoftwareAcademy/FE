import { ChevronRight } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { useGuideList } from "@/features/guide/hooks/useGuideApi";
import type { GuideListEntry } from "@/features/guide/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface GuideLoadSheetProps {
  visible: boolean;
  // 지금 쓰는 기획은 목록에서 뺀다
  excludeId?: string;
  onClose: () => void;
  onSelect: (entry: GuideListEntry) => void;
}

// 새 기획 '지난 기획 불러오기': 내 기획(작성 중 · 완료 · 실패) 중 하나의 입력을 가져온다
export default function GuideLoadSheet({
  visible,
  excludeId,
  onClose,
  onSelect,
}: GuideLoadSheetProps) {
  const t = useT();
  const { entries, isPending } = useGuideList();
  const items = entries.filter((entry) => entry.id !== excludeId && entry.title);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">지난 기획 불러오기</Text>
      <Text className="mt-1 text-[13px] text-sub">
        고르면 입력칸이 채워져요 · 고쳐서 다시 받을 수 있어요
      </Text>
      <ScrollView style={{ maxHeight: 420 }} className="mt-5">
        {isPending ? (
          <ActivityIndicator className="py-6" color={colors.sub} />
        ) : items.length === 0 ? (
          <Text className="py-6 text-center text-[14px] text-sub">불러올 기획이 없어요</Text>
        ) : (
          <View className="gap-3">
            {items.map((entry) => (
              <Pressable
                key={entry.id}
                onPress={() => onSelect(entry)}
                className="flex-row items-center rounded-[14px] border border-line bg-paper px-4 py-4"
                accessibilityRole="button"
                accessibilityLabel={t("{{title}} 불러오기", { title: entry.title })}
              >
                <View className="flex-1">
                  <Text className="font-bold text-[16px]" numberOfLines={1}>
                    {entry.title}
                    {entry.goodsType ? ` · ${t(GOODS_TYPE_LABEL[entry.goodsType])}` : ""}
                  </Text>
                  <Text className="mt-1 text-[13px] text-sub" numberOfLines={1}>
                    {[
                      entry.updatedAt,
                      entry.countries.map((code) => t(COUNTRY_LABEL[code])).join(" · "),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.ink} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </BottomSheet>
  );
}
