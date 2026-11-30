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

interface GuidePlanSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (entry: GuideListEntry) => void;
}

// 배 등록 '조각비책에서 불러오기': 분석을 마친 기획만. 등록함은 서버 projectId 가 있을 때만
export default function GuidePlanSheet({ visible, onClose, onSelect }: GuidePlanSheetProps) {
  const t = useT();
  const { entries, isPending } = useGuideList("done");

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">조각비책에서 불러오기</Text>
      <Text className="mt-1 text-[13px] text-sub">분석한 기획을 고르면 등록 폼이 채워져요</Text>
      <ScrollView style={{ maxHeight: 420 }} className="mt-5">
        {isPending ? (
          <ActivityIndicator className="py-6" color={colors.sub} />
        ) : entries.length === 0 ? (
          <Text className="py-6 text-center text-[14px] text-sub">아직 분석한 기획이 없어요</Text>
        ) : (
          <View className="gap-3">
            {entries.map((entry) => (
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
                {entry.projectId !== undefined && (
                  <Text className="mr-1 font-medium text-[13px] text-navy">등록함</Text>
                )}
                <ChevronRight size={18} color={colors.ink} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </BottomSheet>
  );
}
