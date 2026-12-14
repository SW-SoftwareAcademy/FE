import {
  ChevronRight,
  ExternalLink,
  MessageCircle,
  MessageSquare,
  MessagesSquare,
  Shield,
} from "lucide-react-native";
import type { ComponentType } from "react";
import { Pressable, View } from "react-native";
import type { ArtistChannels, ExternalChannel } from "@/features/artistProfile/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface ChannelSheetProps {
  visible: boolean;
  onClose: () => void;
  artistName: string;
  channels: ArtistChannels;
  onSelectExternal: (channel: ExternalChannel) => void;
  // 앱 안 커뮤니티(작가 게시물·댓글)로 이동
  onSelectInApp: () => void;
}

type IconComponent = ComponentType<{ size?: number; color?: string }>;

function ChannelRow({
  Icon,
  title,
  description,
  external,
  onPress,
}: {
  Icon: IconComponent;
  title: string;
  description: string;
  external: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3.5 py-3">
      <View className="h-11 w-11 items-center justify-center rounded-full bg-tint">
        <Icon size={20} color={colors.navy} />
      </View>
      <View className="flex-1">
        <Text className="font-bold text-[15px]">{title}</Text>
        <Text className="text-[12px] text-sub">{description}</Text>
      </View>
      {external ? (
        <ExternalLink size={18} color={colors.sub} />
      ) : (
        <ChevronRight size={18} color={colors.sub} />
      )}
    </Pressable>
  );
}

export default function ChannelSheet({
  visible,
  onClose,
  artistName,
  channels,
  onSelectExternal,
  onSelectInApp,
}: ChannelSheetProps) {
  const t = useT();
  const { discord, openChat } = channels;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">
        {t("{{name}} 작가와 소통하기", { name: artistName })}
      </Text>
      <Text className="mt-1 text-[13px] text-sub">편한 방법을 골라 주세요</Text>
      <View className="mt-4">
        {discord && (
          <ChannelRow
            Icon={MessageSquare}
            title="디스코드"
            description={t("{{name}}의 작업실 서버 · 멤버 {{count}}명", {
              name: artistName,
              count: discord.memberCount.toLocaleString("ko-KR"),
            })}
            external
            onPress={() => onSelectExternal(discord)}
          />
        )}
        {openChat && (
          <ChannelRow
            Icon={MessageCircle}
            title="카카오톡 오픈채팅"
            description={t("{{name}} 굿즈 오픈채팅 · 참여 {{count}}명", {
              name: artistName,
              count: openChat.memberCount.toLocaleString("ko-KR"),
            })}
            external
            onPress={() => onSelectExternal(openChat)}
          />
        )}
        <ChannelRow
          Icon={MessagesSquare}
          title="앱 안에서 소통하기"
          description="작가 공지와 팬 댓글 · JOGAKBO 커뮤니티"
          external={false}
          onPress={onSelectInApp}
        />
      </View>
      <View className="mt-4 flex-row gap-2">
        <Shield size={14} color={colors.sub} style={{ marginTop: 2 }} />
        <Text className="flex-1 text-[12px] leading-[18px] text-sub">
          결제는 앱 안에서 할 때만 보호돼요 채팅방에서 송금을 요청받으면 주의하세요
        </Text>
      </View>
    </BottomSheet>
  );
}
