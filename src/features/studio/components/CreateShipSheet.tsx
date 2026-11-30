import { BookOpen, ClipboardList, PackagePlus } from "lucide-react-native";
import type { FC } from "react";
import { Pressable, View } from "react-native";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { colors } from "@/shared/theme/colors";

export type CreateShipPath = "survey" | "guide" | "direct";

const OPTIONS: {
  key: CreateShipPath;
  title: string;
  description: string;
  Icon: FC<{ size?: number; color?: string }>;
}[] = [
  {
    key: "survey",
    title: "수요조사 먼저 열기",
    description: "결제 없이 몇 명이 몇 개를 원하는지\n먼저 알아봐요",
    Icon: ClipboardList,
  },
  {
    key: "guide",
    title: "조각비책으로 기획부터",
    description: "어느 나라에 어떻게 팔면 좋을지 검토받고,\n결과를 등록 화면에 채워요",
    Icon: BookOpen,
  },
  {
    key: "direct",
    title: "바로 등록하기",
    description: "굿즈와 가격이 정해져 있다면 바로 등록해요",
    Icon: PackagePlus,
  },
];

interface CreateShipSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (path: CreateShipPath) => void;
}

export default function CreateShipSheet({ visible, onClose, onSelect }: CreateShipSheetProps) {
  const t = useT();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">새 공동제작 만들기</Text>
      <Text className="mt-1 text-[13px] text-sub">
        어떻게 시작할까요 · 수요조사는 공동제작으로 바로 이어져요
      </Text>
      <View className="mt-5 gap-3">
        {OPTIONS.map(({ key, title, description, Icon }) => (
          <Pressable
            key={key}
            onPress={() => onSelect(key)}
            className="flex-row items-center rounded-[14px] border border-line bg-paper px-4 py-4"
            accessibilityRole="button"
            accessibilityLabel={t(title)}
          >
            <View className="h-10 w-10 items-center justify-center rounded-full bg-tint">
              <Icon size={20} color={colors.sub} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-bold text-[16px]">{title}</Text>
              <Text className="mt-0.5 text-[13px] leading-[19px] text-sub">{description}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </BottomSheet>
  );
}
