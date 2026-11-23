import { useState } from "react";
import { Pressable, View } from "react-native";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import { filterStudioShips } from "@/features/studio/api/studioApi";
import { STUDIO_STATUS_LABEL } from "@/features/studio/constants";
import {
  EMPTY_STUDIO_FILTER,
  type StudioFilter,
  type StudioShip,
  type StudioShipStatus,
} from "@/features/studio/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";

interface StudioFilterSheetProps {
  visible: boolean;
  value: StudioFilter;
  ships: StudioShip[];
  onClose: () => void;
  onApply: (filter: StudioFilter) => void;
}

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

export default function StudioFilterSheet({
  visible,
  value,
  ships,
  onClose,
  onApply,
}: StudioFilterSheetProps) {
  const [draft, setDraft] = useState<StudioFilter>(value);
  const count = filterStudioShips(ships, { filter: draft }).length;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-[18px]">필터</Text>
        <Pressable onPress={() => setDraft(EMPTY_STUDIO_FILTER)} hitSlop={8}>
          <Text className="font-medium text-[15px] text-navy">초기화</Text>
        </Pressable>
      </View>
      <View className="mt-6">
        <Text className="font-bold text-[15px]">상태</Text>
        <View className="mt-3 flex-row flex-wrap gap-2">
          {(Object.keys(STUDIO_STATUS_LABEL) as StudioShipStatus[]).map((status) => (
            <Chip
              key={status}
              label={STUDIO_STATUS_LABEL[status]}
              selected={draft.statuses.includes(status)}
              onPress={() =>
                setDraft((prev) => ({ ...prev, statuses: toggle(prev.statuses, status) }))
              }
            />
          ))}
        </View>
      </View>
      <View className="mt-6">
        <Text className="font-bold text-[15px]">굿즈 종류</Text>
        <View className="mt-3 flex-row flex-wrap gap-2">
          {(Object.keys(GOODS_TYPE_LABEL) as GoodsType[]).map((type) => (
            <Chip
              key={type}
              label={GOODS_TYPE_LABEL[type]}
              selected={draft.goodsTypes.includes(type)}
              onPress={() =>
                setDraft((prev) => ({ ...prev, goodsTypes: toggle(prev.goodsTypes, type) }))
              }
            />
          ))}
        </View>
      </View>
      <Button
        label={`공동제작 ${count}개 보기`}
        className="mt-10"
        disabled={count === 0}
        onPress={() => {
          onApply(draft);
          onClose();
        }}
      />
    </BottomSheet>
  );
}
