import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Check, ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import ChannelDiscordIcon from "@/assets/icons/main/profile/channel-discord.svg";
import type { Artist } from "@/features/artist/types";
import useFollow from "@/features/follow/hooks/useFollow";
import Text from "@/shared/components/ui/Text";
import VerifiedBadge from "@/shared/components/ui/VerifiedBadge";
import { formatCount } from "@/shared/lib/format";
import { colors } from "@/shared/theme/colors";
import type { ImageAsset } from "@/shared/types/image";
import { useT } from "@/shared/i18n";

interface ProfileHeaderProps {
  artist: Artist;
  coverImage: ImageAsset;
  onFollowed: () => void;
  onPressChannel: () => void;
  onPressProposal: () => void;
  actions?: ReactNode;
  channelLabel?: string;
}

export default function ProfileHeader({
  artist,
  coverImage,
  onFollowed,
  onPressChannel,
  onPressProposal,
  actions,
  channelLabel = "작가와 소통하기",
}: ProfileHeaderProps) {
  const t = useT();
  const { isFollowing, toggle } = useFollow(artist.id, artist.following);

  return (
    <View>
      <Image source={coverImage} style={{ width: "100%", height: 132 }} contentFit="cover" />
      <View className="px-5">
        <View className="-mt-10 h-[84px] w-[84px] overflow-hidden rounded-full border-4 border-[#F7F3EA]">
          <Image
            source={artist.avatar}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        </View>
        <View className="mt-2 flex-row items-center gap-1.5">
          <Text className="font-bold text-[22px]">{artist.name}</Text>
          <Text className="text-[15px] text-sub">[{artist.romanizedName}]</Text>
          {artist.verified && <VerifiedBadge size={16} />}
        </View>
        <Text className="mt-2 text-[13px]">
          {t("팔로워 {{followers}}", { followers: formatCount(artist.followerCount) })}
        </Text>
        {actions ?? (
          <View className="mt-4 flex-row gap-1.5">
            <Pressable
              onPress={() => {
                if (toggle() && !isFollowing) onFollowed();
              }}
              className={`h-11 flex-1 flex-row items-center justify-center gap-1.5 rounded-[10px] ${
                isFollowing ? "border border-navy bg-card" : "bg-navy active:bg-navy-pressed"
              }`}
              accessibilityLabel={t(isFollowing ? "팔로잉 취소" : "팔로우")}
            >
              {isFollowing && <Check size={16} color={colors.navy} />}
              <Text className={`font-bold text-[15px] ${isFollowing ? "text-navy" : "text-white"}`}>
                {isFollowing ? "팔로잉" : "팔로우"}
              </Text>
            </Pressable>
            <Pressable
              onPress={onPressProposal}
              className="h-11 flex-1 items-center justify-center rounded-[10px] border border-navy bg-card"
            >
              <Text className="font-bold text-[15px] text-navy">굿즈 제안하기</Text>
            </Pressable>
          </View>
        )}
        <Pressable
          onPress={onPressChannel}
          className="mt-3 flex-row items-center gap-1.5 self-start"
          hitSlop={6}
        >
          <ChannelDiscordIcon width={18} height={18} />
          <Text className="font-medium text-[13px] text-navy underline">{channelLabel}</Text>
          <ChevronRight size={14} color={colors.navy} />
        </Pressable>
      </View>
    </View>
  );
}
