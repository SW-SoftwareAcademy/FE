import { useState } from "react";
import { Pressable, View } from "react-native";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { REJECT_REASON_LABEL } from "@/features/studio/constants";
import useProposalArtwork from "@/features/studio/hooks/useProposalArtwork";
import type { ReceivedProposal } from "@/features/studio/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import useCountryName from "@/shared/hooks/useCountryName";
import { TranslationNote } from "@/shared/components/ui/TranslatedText";
import { useT } from "@/shared/i18n";

interface ProposalSheetProps {
  proposal: ReceivedProposal | null;
  onClose: () => void;
  onAccept: (proposal: ReceivedProposal) => void;
  onOpenSurvey: (proposal: ReceivedProposal) => void;
  onPlan: (proposal: ReceivedProposal) => void;
  onReject: (proposal: ReceivedProposal) => void;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="text-[14px] text-sub">{label}</Text>
      {/* 게시물 내용처럼 긴 값은 한 줄로 줄인다 */}
      <Text className="ml-4 shrink font-bold text-[14px]" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

// 작품 · 제안 글. 기계 번역됐으면 원문 보기 하나로 둘 다 전환한다
function ProposalTexts({ proposal }: { proposal: ReceivedProposal }) {
  const [showingOriginal, setShowingOriginal] = useState(false);
  // 게시물을 골랐으면 그 게시물의 실제 내용으로 보여 준다
  const artwork = useProposalArtwork(proposal);
  const translated = Boolean(artwork.original || proposal.messageOriginal);
  const pick = (text: string, original?: string) => (showingOriginal && original ? original : text);

  return (
    <>
      <View className="mt-4 gap-3 rounded-xl bg-tint px-4 py-4">
        <InfoRow label="굿즈" value={GOODS_TYPE_LABEL[proposal.goodsType]} />
        <InfoRow label="작품" value={pick(artwork.title, artwork.original)} />
        <InfoRow label="희망 가격" value={proposal.priceLabel} />
      </View>
      <Text className="mt-4 text-[14px] leading-[22px]">
        {pick(proposal.message, proposal.messageOriginal)}
      </Text>
      {translated && (
        <TranslationNote
          showingOriginal={showingOriginal}
          onToggle={() => setShowingOriginal((prev) => !prev)}
        />
      )}
    </>
  );
}

export default function ProposalSheet({
  proposal,
  onClose,
  onAccept,
  onOpenSurvey,
  onPlan,
  onReject,
}: ProposalSheetProps) {
  const t = useT();
  const countryNameOf = useCountryName();
  return (
    <BottomSheet visible={proposal !== null} onClose={onClose}>
      {proposal && (
        <>
          <Text className="font-bold text-[20px]">
            {t("{{name}}님의 제안", { name: proposal.fanNickname })}
          </Text>
          <Text className="mt-1 text-[13px] text-sub">
            {proposal.receivedAt} · {countryNameOf(proposal.countryCode) || proposal.countryLabel}
          </Text>
          <ProposalTexts key={proposal.id} proposal={proposal} />

          {proposal.status === "new" && (
            <View className="mt-5 gap-2.5">
              <Button label="수락하고 수요조사 열기" onPress={() => onAccept(proposal)} />
              <Button label="기획하기" variant="outline" onPress={() => onPlan(proposal)} />
              <Pressable
                onPress={() => onReject(proposal)}
                className="h-11 items-center justify-center"
                accessibilityRole="button"
              >
                <Text className="font-medium text-[15px] text-sub">반려하기</Text>
              </Pressable>
            </View>
          )}

          {proposal.status === "accepted" && (
            <View className="mt-5 gap-2.5">
              <Button label="수요조사 열기" onPress={() => onOpenSurvey(proposal)} />
              <Button label="기획하기" variant="outline" onPress={() => onPlan(proposal)} />
            </View>
          )}

          {proposal.status === "rejected" && (
            <View className="mt-5 rounded-xl border border-line px-4 py-3">
              <Text className="text-[13px] text-sub">
                반려한 제안이에요
                {proposal.rejectReason ? ` · ${t(REJECT_REASON_LABEL[proposal.rejectReason])}` : ""}
              </Text>
              <Text className="mt-1 text-[13px] text-sub">
                {t("팬에게는 '이번엔 어려워요'로만 보여요")}
              </Text>
            </View>
          )}
        </>
      )}
    </BottomSheet>
  );
}
