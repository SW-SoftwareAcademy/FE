import { useState } from "react";
import { View } from "react-native";
import type { FollowNotificationSetting } from "@/features/artistProfile/types";
import useFollowNotificationMutation from "@/features/follow/hooks/useFollowNotificationMutation";
import { toServerId } from "@/shared/api/serverId";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import Toggle from "@/shared/components/ui/Toggle";
import { useT } from "@/shared/i18n";

interface FollowAlertSheetProps {
  visible: boolean;
  onClose: () => void;
  artistName: string;
  artistId?: string;
  // 서버 알림 설정 (팔로우 직후에는 둘 다 켜져 있다)
  initial?: FollowNotificationSetting;
}

type OptionKey = keyof FollowNotificationSetting;

const OPTIONS: { key: OptionKey; title: string; description: string }[] = [
  { key: "newShip", title: "새 공동제작", description: "새 배를 띄우면 알려드려요" },
  {
    key: "production",
    title: "제작 진행 소식",
    description: "샘플·제작 과정이 올라오면 알려드려요",
  },
];

// 팔로우하면 두 알림이 켜진 채로 시작한다
const DEFAULT_SETTING: FollowNotificationSetting = { newShip: true, production: true };

const REQUEST_FIELD = { newShip: "newProject", production: "productionUpdate" } as const;

export default function FollowAlertSheet({
  visible,
  onClose,
  artistName,
  artistId,
  initial,
}: FollowAlertSheetProps) {
  const t = useT();
  const serverId = toServerId(artistId);
  const start = initial ?? DEFAULT_SETTING;
  const [enabled, setEnabled] = useState<FollowNotificationSetting>(start);
  const updateNotification = useFollowNotificationMutation(serverId);

  const change = (key: OptionKey, value: boolean) =>
    setEnabled((prev) => ({ ...prev, [key]: value }));

  // 시트를 닫을 때 처음 값에서 바뀐 항목만 보낸다
  // (토글마다 보내면 팔로우 요청보다 먼저 도착해 ARTIST409_01 이 날 수 있다)
  const close = () => {
    const changed = OPTIONS.filter(({ key }) => enabled[key] !== start[key]);
    if (serverId !== undefined && changed.length > 0) {
      updateNotification.mutate(
        Object.fromEntries(changed.map(({ key }) => [REQUEST_FIELD[key], enabled[key]])),
      );
    }
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={close}>
      <Text className="font-bold text-[18px]">
        {t("{{name}} 작가의 소식을 알려드릴게요", { name: artistName })}
      </Text>
      <Text className="mt-1 text-[13px] text-sub">
        받고 싶은 소식만 켜 두세요. 마이페이지에서 언제든 바꿀 수 있어요
      </Text>
      <View className="mt-5 gap-5">
        {OPTIONS.map((option) => (
          <View key={option.key} className="flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-[15px]">{option.title}</Text>
              <Text className="text-[12px] text-sub">{option.description}</Text>
            </View>
            <Toggle
              value={enabled[option.key]}
              onChange={(value) => change(option.key, value)}
              accessibilityLabel={t(option.title)}
            />
          </View>
        ))}
      </View>
      <Button label="확인" className="mt-12" onPress={close} />
    </BottomSheet>
  );
}
