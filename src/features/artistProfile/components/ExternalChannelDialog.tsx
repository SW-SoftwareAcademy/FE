import { TriangleAlert } from "lucide-react-native";
import { Linking, View } from "react-native";
import ChannelDiscordIcon from "@/assets/icons/main/profile/channel-discord.svg";
import type { ExternalChannel } from "@/features/artistProfile/types";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const CHANNEL_TEXT: Record<ExternalChannel["type"], { name: string; description: string }> = {
  discord: { name: "디스코드", description: "앱 밖의 채팅 서버로 연결돼요" },
  openChat: { name: "오픈채팅", description: "카카오톡 오픈채팅방으로 연결돼요" },
};

interface ExternalChannelDialogProps {
  channel: ExternalChannel | null;
  artistName: string;
  onClose: () => void;
}

export default function ExternalChannelDialog({
  channel,
  artistName,
  onClose,
}: ExternalChannelDialogProps) {
  const t = useT();
  const text = channel ? CHANNEL_TEXT[channel.type] : null;

  return (
    <ConfirmDialog
      visible={channel !== null}
      icon={<ChannelDiscordIcon width={44} height={44} />}
      title={
        text
          ? t("{{name}} 작가님의 {{channel}}로 이동해요", {
              name: artistName,
              channel: t(text.name),
            })
          : ""
      }
      description={text?.description}
      confirmLabel="이동하기"
      onCancel={onClose}
      onConfirm={() => {
        if (channel) Linking.openURL(channel.url).catch(() => undefined);
        onClose();
      }}
    >
      <View className="mt-4 flex-row gap-2 rounded-lg bg-[#FBEDEA] px-3 py-2.5">
        <TriangleAlert
          size={16}
          color={colors.terra}
          fill={colors.terra}
          stroke="#FFFFFF"
          style={{ marginTop: 1 }}
        />
        <Text className="flex-1 font-bold text-[13px] leading-[19px] text-ink">
          결제는 앱 안에서 할 때만 보호돼요. 채팅방에서 송금을 요청받으면 주의하세요
        </Text>
      </View>
    </ConfirmDialog>
  );
}
