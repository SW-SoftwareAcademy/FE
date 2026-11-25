import { router, useLocalSearchParams } from "expo-router";
import { ChevronDown, ChevronUp, FileDown } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import { onlyDigits, withComma } from "@/features/artistSurvey/lib/surveyForm";
import { emptyGuideInput, isGuideInputReady } from "@/features/guide/lib/guideResult";
import { useGuideRecord, useGuideStore } from "@/features/guide/store/guideStore";
import type { GuideInput, GuideRecord } from "@/features/guide/types";
import GuideLoadingCard from "@/features/shipRegister/components/GuideLoadingCard";
import GuidePlanSheet from "@/features/shipRegister/components/GuidePlanSheet";
import { ARRIVAL_COUNTRIES, GUIDE_LOADING_MS } from "@/features/shipRegister/constants";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import { useReceivedProposal } from "@/features/studio/hooks/useReceivedProposals";
import type { ReceivedProposal } from "@/features/studio/types";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import { FormInput, FormSection } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import type { ImageAsset } from "@/shared/types/image";

type GuideParams = { planId?: string; proposalId?: string; fail?: string };

// 제안에서 시작하면 제안 내용을 받은 뒤 폼을 채운다
export default function ArtistGuideNew() {
  const params = useLocalSearchParams<GuideParams>();
  const existing = useGuideRecord(params.planId);
  const proposalId = params.proposalId ?? existing?.proposalId;
  const { data, isPending } = useReceivedProposal(proposalId);

  if (proposalId && isPending) return <SafeAreaView className="flex-1 bg-paper" />;
  return <GuideNewForm params={params} proposal={data?.proposal} />;
}

function GuideNewForm({
  params,
  proposal,
}: {
  params: GuideParams;
  proposal: ReceivedProposal | undefined;
}) {
  const existing = useGuideRecord(params.planId);
  const saveDraft = useGuideStore((state) => state.saveDraft);
  const showToast = useToastStore((state) => state.show);

  const [planId] = useState(() => params.planId ?? `plan-${Date.now()}`);
  const [initial] = useState<GuideInput>(() => {
    if (existing) return existing.input;
    if (proposal) {
      return {
        ...emptyGuideInput(),
        artworkTitle: proposal.artworkTitle,
        description: proposal.message,
        goodsType: proposal.goodsType,
      };
    }
    return emptyGuideInput();
  });
  const [input, setInput] = useState<GuideInput>(initial);
  const [priceOpen, setPriceOpen] = useState(
    Boolean(initial.cost || initial.price || initial.minQuantity),
  );
  const [loadOpen, setLoadOpen] = useState(false);
  const [loadedImage, setLoadedImage] = useState<ImageAsset | undefined>();
  const [loading, setLoading] = useState(false);

  const update = (patch: Partial<GuideInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const dirty = JSON.stringify(input) !== JSON.stringify(initial);
  const ready = isGuideInputReady(input);
  const proposalBadge = proposal ? "제안에서 가져옴" : undefined;

  const toggleCountry = (code: ArrivalCountry) =>
    update({
      countries: input.countries.includes(code)
        ? input.countries.filter((item) => item !== code)
        : ARRIVAL_COUNTRIES.filter((item) => item === code || input.countries.includes(item)),
    });

  const onBack = () => {
    if (dirty) {
      saveDraft(planId, input, { proposalId: proposal?.id, image: loadedImage ?? proposal?.image });
      showToast("작성 중으로 저장했어요 · 조각비책에서 이어 쓸 수 있어요");
    }
    goBack();
  };

  const onLoad = (record: GuideRecord) => {
    setLoadOpen(false);
    setLoading(true);
    setTimeout(() => {
      setInput(record.input);
      setLoadedImage(record.image);
      setPriceOpen(Boolean(record.input.cost || record.input.price || record.input.minQuantity));
      setLoading(false);
    }, GUIDE_LOADING_MS);
  };

  const onSubmit = () => {
    saveDraft(planId, input, { proposalId: proposal?.id, image: loadedImage ?? proposal?.image });
    router.replace({
      pathname: "/artist/plan/[planId]/analyzing",
      params: params.fail ? { planId, fail: params.fail } : { planId },
    });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title="새 기획"
        onBack={onBack}
        right={
          <Pressable
            onPress={() => setLoadOpen(true)}
            hitSlop={8}
            accessibilityLabel="지난 기획 불러오기"
          >
            <FileDown size={24} color={colors.ink} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="mt-2 text-[13px] leading-[20px] text-sub">
          작품과 굿즈 계획을 알려 주면, 어느 나라에 어떻게 팔면 좋을지 공공데이터로 검토해 드려요
        </Text>
        {proposal && (
          <View className="mt-4 rounded-xl bg-tint px-4 py-3">
            <Text className="font-medium text-[14px]">
              {proposal.fanNickname}님의 제안에서 채웠어요
            </Text>
            <Text className="mt-0.5 text-[12px] text-sub">
              {GOODS_TYPE_LABEL[proposal.goodsType]} · 희망 {proposal.priceLabel}
            </Text>
          </View>
        )}

        <FormSection title="작품명" badge={proposalBadge}>
          <FormInput
            value={input.artworkTitle}
            onChangeText={(artworkTitle) => update({ artworkTitle })}
            placeholder="예: 달토끼"
            accessibilityLabel="작품명"
          />
        </FormSection>

        <FormSection title="작품 설명" badge={proposalBadge}>
          <FormInput
            value={input.description}
            onChangeText={(description) => update({ description })}
            placeholder="어떤 작품인지 한두 문장으로"
            multiline
            accessibilityLabel="작품 설명"
          />
        </FormSection>

        <FormSection title="만들 굿즈" badge={proposalBadge}>
          <View className="flex-row flex-wrap gap-2">
            {(Object.keys(GOODS_TYPE_LABEL) as GoodsType[]).map((type) => (
              <Chip
                key={type}
                label={GOODS_TYPE_LABEL[type]}
                selected={input.goodsType === type}
                onPress={() => update({ goodsType: type })}
              />
            ))}
          </View>
        </FormSection>

        <FormSection title="콘셉트">
          <FormInput
            value={input.concept}
            onChangeText={(concept) => update({ concept })}
            placeholder="예: 귀엽고 전통적인 분위기"
            accessibilityLabel="콘셉트"
          />
        </FormSection>

        <FormSection title="판매 희망 나라">
          <View className="flex-row flex-wrap gap-2">
            {ARRIVAL_COUNTRIES.map((code) => (
              <Chip
                key={code}
                label={COUNTRY_LABEL[code]}
                selected={input.countries.includes(code)}
                onPress={() => toggleCountry(code)}
              />
            ))}
          </View>
        </FormSection>

        <Pressable
          onPress={() => setPriceOpen((prev) => !prev)}
          className="mt-7 flex-row items-center justify-between"
          accessibilityRole="button"
          accessibilityState={{ expanded: priceOpen }}
          accessibilityLabel="가격 · 수량도 검토받기"
        >
          <View>
            <Text className="font-bold text-[15px]">가격 · 수량도 검토받기</Text>
            <Text className="mt-0.5 text-[12px] text-sub">
              선택 · 넣으면 손익분기 수량을 계산해요
            </Text>
          </View>
          {priceOpen ? (
            <ChevronDown size={20} color={colors.ink} />
          ) : (
            <ChevronUp size={20} color={colors.ink} />
          )}
        </Pressable>
        {priceOpen && (
          <>
            <FormSection title="제작 원가 (개당)" required={false}>
              <FormInput
                value={withComma(input.cost)}
                onChangeText={(value) => update({ cost: onlyDigits(value) })}
                placeholder="예: 5,000"
                prefix="₩"
                numeric
                accessibilityLabel="제작 원가"
              />
            </FormSection>
            <FormSection title="판매 가격 (개당)" required={false}>
              <FormInput
                value={withComma(input.price)}
                onChangeText={(value) => update({ price: onlyDigits(value) })}
                placeholder="예: 12,000"
                prefix="₩"
                numeric
                accessibilityLabel="판매 가격"
              />
            </FormSection>
            <FormSection title="최소 제작 수량" required={false}>
              <FormInput
                value={input.minQuantity}
                onChangeText={(value) => update({ minQuantity: onlyDigits(value) })}
                placeholder="예: 30"
                suffix="개"
                numeric
                accessibilityLabel="최소 제작 수량"
              />
            </FormSection>
          </>
        )}
      </ScrollView>

      <View className="px-5 pb-3 pt-2">
        <Button label="비책 받기" disabled={!ready} onPress={onSubmit} />
      </View>

      <GuidePlanSheet
        visible={loadOpen}
        title="지난 기획 불러오기"
        description="고르면 입력칸이 채워져요 · 고쳐서 다시 받을 수 있어요"
        showRegistered={false}
        onClose={() => setLoadOpen(false)}
        onSelect={onLoad}
      />
      <GuideLoadingCard
        visible={loading}
        title="지난 기획 불러오는 중이에요"
        description={"작품명 · 설명 · 굿즈 · 나라를\n채우고 있어요"}
      />
    </SafeAreaView>
  );
}
