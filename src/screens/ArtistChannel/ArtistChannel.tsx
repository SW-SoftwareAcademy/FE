import { router } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ChannelDiscordIcon from "@/assets/icons/main/profile/channel-discord.svg";
import useOwnerProfile, { channelKindLabel } from "@/features/artistAccount/hooks/useOwnerProfile";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";

export default function ArtistChannel() {
  const { owner } = useOwnerProfile();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="연락 채널" />
      <View className="flex-1 px-5 pt-4">
        <View className="flex-row items-center gap-3 rounded-2xl bg-tint px-4 py-4">
          <ChannelDiscordIcon width={32} height={32} />
          <View className="flex-1">
            <Text className="font-bold text-[16px]">
              {channelKindLabel(owner?.channelUrl ?? "") ?? "디스코드"}
            </Text>
            <Text className="mt-0.5 text-[14px]">{owner?.channelUrl ?? ""}</Text>
          </View>
        </View>
        <Text className="mt-3 text-[13px] leading-[20px] text-sub">
          {
            "팬에게는 작가 페이지의 '작가와 소통하기'로 보여요\n주소는 프로필 편집에서 바꿀 수 있어요"
          }
        </Text>
      </View>
      <View className="px-5 pb-3">
        <Button
          label="프로필 편집에서 바꾸기"
          variant="outline"
          onPress={() => router.push("/artist/profile-edit")}
        />
      </View>
    </SafeAreaView>
  );
}
