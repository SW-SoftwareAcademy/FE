import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { GUIDE_PLANS } from "@/features/shipRegister/api/guidePlanMock";
import { useShipRegisterStore } from "@/features/shipRegister/store/shipRegisterStore";
import type { GuidePlan } from "@/features/shipRegister/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";

interface GuidePlanSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (plan: GuidePlan) => void;
}

export default function GuidePlanSheet({ visible, onClose, onSelect }: GuidePlanSheetProps) {
  const registeredPlanIds = useShipRegisterStore((state) => state.registeredPlanIds);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">조각비책에서 불러오기</Text>
      <Text className="mt-1 text-[13px] text-sub">분석한 기획을 고르면 등록 폼이 채워져요</Text>
      <View className="mt-5 gap-3">
        {GUIDE_PLANS.map((plan) => {
          const registered = registeredPlanIds.includes(plan.id);
          return (
            <Pressable
              key={plan.id}
              onPress={() => onSelect(plan)}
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
                  {plan.countries.map((code) => COUNTRY_LABEL[code]).join(" · ")} ·{" "}
                  {plan.recommendation}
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
