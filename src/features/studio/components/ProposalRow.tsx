import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import StudioStatusPill from "@/features/studio/components/StudioStatusPill";
import { PROPOSAL_BOX_LABEL } from "@/features/studio/constants";
import type { ProposalBoxStatus, ReceivedProposal } from "@/features/studio/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

const TONE: Record<ProposalBoxStatus, { bg: string; text: string }> = {
  new: { bg: "#E6E8F1", text: "#3F4A7C" },
  accepted: { bg: "#E4EEE6", text: "#4F7A5A" },
  rejected: { bg: "#EFE9DC", text: "#6E675D" },
};

interface ProposalRowProps {
  proposal: ReceivedProposal;
  onPressDetail: () => void;
}

export default function ProposalRow({ proposal, onPressDetail }: ProposalRowProps) {
  const t = useT();
  const tone = TONE[proposal.status];

  return (
    <View className="flex-row items-center py-4">
      <Image source={proposal.image} style={{ width: 72, height: 72, borderRadius: 10 }} />
      <View className="ml-4 flex-1">
        <View className="flex-row items-center gap-1.5">
          <StudioStatusPill
            label={PROPOSAL_BOX_LABEL[proposal.status]}
            bg={tone.bg}
            color={tone.text}
          />
          <Text className="flex-1 text-[13px] text-sub" numberOfLines={1}>
            {proposal.fanNickname} · {proposal.receivedAt}
          </Text>
        </View>
        <Text className="mt-1 font-bold text-[15px]" numberOfLines={1}>
          {proposal.artworkTitle} {GOODS_TYPE_LABEL[proposal.goodsType]}
        </Text>
        <Text className="mt-0.5 font-bold text-[13px]">
          {t("희망 {{price}}", { price: proposal.priceLabel })}
        </Text>
      </View>
      <Pressable
        onPress={onPressDetail}
        className="ml-4 h-[34px] items-center justify-center rounded-full bg-[#EFE9DC] px-3"
        accessibilityRole="button"
        accessibilityLabel={t("{{name}}님의 제안 상세보기", { name: proposal.fanNickname })}
      >
        <Text className="font-medium text-[13px]">상세보기</Text>
      </Pressable>
    </View>
  );
}
