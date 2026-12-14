import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useOwnerProfile, { useMyArtistId } from "@/features/artistAccount/hooks/useOwnerProfile";
import useArtistIdentity from "@/features/artistMode/hooks/useArtistIdentity";
import { draftToPreview } from "@/features/shipRegister/lib/shipPreview";
import { useShipPreviewStore } from "@/features/shipRegister/store/shipRegisterStore";
import { DetailBody } from "@/screens/CoproductionDetail/CoproductionDetail";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";

export default function ArtistShipPreview() {
  const draft = useShipPreviewStore((state) => state.draft);
  const { artistName } = useArtistIdentity();
  // 작가 머리는 내 작가 프로필 (목업 작가 사진을 쓰지 않는다)
  const artistId = useMyArtistId();
  const { owner } = useOwnerProfile();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="팬에게 보이는 화면" />
      {draft ? (
        <DetailBody
          item={draftToPreview(draft, {
            id: artistId ? String(artistId) : undefined,
            name: owner?.name || artistName,
            avatar: owner?.avatar || undefined,
          })}
          isGuest={false}
          preview
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[15px] text-sub">미리볼 내용이 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
