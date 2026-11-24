import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { toRegisterPlan } from "@/features/guide/lib/toRegisterPlan";
import { useDoneGuideRecords } from "@/features/guide/store/guideStore";
import type { GuideRecord } from "@/features/guide/types";
import { useShipRegisterStore } from "@/features/shipRegister/store/shipRegisterStore";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";

interface GuidePlanSheetProps {
  visible: boolean;
  title?: string;
  description?: string;
  showRegistered?: boolean;
  onClose: () => void;
  onSelect: (record: GuideRecord) => void;
}

export default function GuidePlanSheet({
  visible,
  title = "조각비책에서 불러오기",
  description = "분석한 기획을 고르면 등록 폼이 채워져요",
  showRegistered = true,
  onClose,
  onSelect,
}: GuidePlanSheetProps) {
  const registeredPlanIds = useShipRegisterStore((state) => state.registeredPlanIds);
  const records = useDoneGuideRecords();

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">{title}</Text>
      <Text className="mt-1 text-[13px] text-sub">{description}</Text>
      <View className="mt-5 gap-3">
        {records.length === 0 && (
          <Text className="py-6 text-center text-[14px] text-sub">아직 분석한 기획이 없어요</Text>
        )}
        {records.map((record) => {
          const plan = toRegisterPlan(record);
          const registered = showRegistered && registeredPlanIds.includes(record.id);
          return (
            <Pressable
              key={record.id}
              onPress={() => onSelect(record)}
              className="flex-row items-center rounded-[14px] border border-line bg-paper px-4 py-4"
              accessibilityRole="button"
              accessibilityLabel={`${plan.artworkTitle} ${GOODS_TYPE_LABEL[plan.goodsType]} 불러오기`}
            >
              <View className="flex-1">
                <Text className="font-bold text-[16px]">
                  {plan.artworkTitle} · {GOODS_TYPE_LABEL[plan.goodsType]}
                </Text>
                <Text className="mt-1 text-[13px] text-sub" numberOfLines={1}>
                  {plan.analyzedAt} ·{" "}
                  {plan.countries.map((code) => COUNTRY_LABEL[code]).join(" · ")}
                  {plan.recommendation ? ` · ${plan.recommendation}` : ""}
                </Text>
              </View>
              {registered && <Text className="mr-1 font-medium text-[13px] text-navy">등록함</Text>}
              <ChevronRight size={18} color={colors.ink} />
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}
