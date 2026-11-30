import { router, useLocalSearchParams } from "expo-router";
import { ChevronDown, ChevronUp, FileDown } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import { onlyDigits, withComma } from "@/features/artistSurvey/lib/surveyForm";
import GuideLoadSheet from "@/features/guide/components/GuideLoadSheet";
import {
  AGE_GROUP_LABEL,
  AGE_GROUPS,
  CONCEPT_MAX,
  CONTENT_GENRES,
  GENDER_LABEL,
  GENRE_LABEL,
  GENRE_MAX,
  type GuideAgeGroup,
  type TargetGender,
  WORK_DESCRIPTION_MAX,
  WORK_TITLE_MAX,
} from "@/features/guide/constants";
import {
  fetchGuideAnalysis,
  useGuideAnalysis,
  useRunGuide,
  useSaveGuide,
} from "@/features/guide/hooks/useGuideApi";
import { emptyGuideDraft, isGuideDraftReady, pricingError } from "@/features/guide/lib/guideServer";
import type { GuideAnalysis, GuideDraft, GuideListEntry } from "@/features/guide/types";
import GuideLoadingCard from "@/features/shipRegister/components/GuideLoadingCard";
import { ARRIVAL_COUNTRIES } from "@/features/shipRegister/constants";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import { useReceivedProposal } from "@/features/studio/hooks/useReceivedProposals";
import type { ReceivedProposal } from "@/features/studio/types";
import { getApiErrorMessage, toApiError } from "@/shared/api/apiError";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import { FormInput, FormSection } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

type GuideParams = { planId?: string; proposalId?: string; copyFrom?: string };

const toast = (message: string) => useToastStore.getState().show(message);

// 이어 쓰기(planId) · 다시 분석(copyFrom, 입력만 복사해 새 기획) · 제안에서 시작(proposalId)
export default function ArtistGuideNew() {
  const params = useLocalSearchParams<GuideParams>();
  const existing = useGuideAnalysis(params.planId);
  const copied = useGuideAnalysis(params.copyFrom);
  const proposalQuery = useReceivedProposal(params.proposalId);

  const waiting =
    (params.planId && existing.isPending) ||
    (params.copyFrom && copied.isPending) ||
    (params.proposalId && proposalQuery.isPending);
  if (waiting) return <SafeAreaView className="flex-1 bg-paper" />;

  return (
    <GuideNewForm
      existing={existing.data}
      copied={copied.data}
      proposal={proposalQuery.data?.proposal}
    />
  );
}

const initialDraft = (
  existing?: GuideAnalysis,
  copied?: GuideAnalysis,
  proposal?: ReceivedProposal,
): GuideDraft => {
  if (existing) return existing.draft;
  if (copied) return copied.draft;
  if (proposal) {
    return {
      ...emptyGuideDraft(),
      artworkTitle: proposal.artworkTitle,
      description: proposal.message,
      goodsType: proposal.goodsType,
      proposalId: Number(proposal.id) || undefined,
    };
  }
  return emptyGuideDraft();
};

const hasPricing = (draft: GuideDraft) =>
  Boolean(draft.cost || draft.price || draft.minQuantity || draft.fixedCost);

function GuideNewForm({
  existing,
  copied,
  proposal,
}: {
  existing?: GuideAnalysis;
  copied?: GuideAnalysis;
  proposal?: ReceivedProposal;
}) {
  const t = useT();
  const save = useSaveGuide();
  const run = useRunGuide();
  // 서버 기획 id · version (처음 저장하면 생긴다)
  const [planId, setPlanId] = useState(existing?.id);
  const [version, setVersion] = useState(existing?.version ?? 0);
  const [initial, setInitial] = useState<GuideDraft>(() =>
    initialDraft(existing, copied, proposal),
  );
  const [draft, setDraft] = useState<GuideDraft>(initial);
  const [priceOpen, setPriceOpen] = useState(hasPricing(initial));
  const [showErrors, setShowErrors] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (patch: Partial<GuideDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const ready = isGuideDraftReady(draft);
  const priceError = pricingError(draft);
  const busy = save.isPending || run.isPending;
  const proposalBadge = proposal ? "제안에서 가져옴" : undefined;

  const toggle = <T,>(list: T[], value: T, max?: number): T[] | null => {
    if (list.includes(value)) return list.filter((item) => item !== value);
    if (max !== undefined && list.length >= max) return null;
    return [...list, value];
  };

  const toggleCountry = (code: ArrivalCountry) =>
    update({
      countries: draft.countries.includes(code)
        ? draft.countries.filter((item) => item !== code)
        : ARRIVAL_COUNTRIES.filter((item) => item === code || draft.countries.includes(item)),
    });

  const toggleGenre = (genre: GuideDraft["genres"][number]) => {
    const next = toggle(draft.genres, genre, GENRE_MAX);
    if (next) update({ genres: next });
    else toast(t("장르는 {{n}}개까지 고를 수 있어요", { n: GENRE_MAX }));
  };

  const toggleAge = (age: GuideAgeGroup) => {
    const next = toggle(draft.ageGroups, age);
    if (next) update({ ageGroups: AGE_GROUPS.filter((item) => next.includes(item)) });
  };

  // 저장 (A15 · A16). 버전이 바뀌었으면(409) 최신 버전을 읽어 두고 입력은 그대로 둔다
  const persist = async () => {
    try {
      const saved = await save.mutateAsync({ id: planId, version, draft });
      setPlanId(saved.id);
      setVersion(saved.version);
      setInitial(draft);
      return saved;
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status === 409 && planId) {
        const latest = await fetchGuideAnalysis(planId).catch(() => undefined);
        if (latest) setVersion(latest.version);
        toast("다른 곳에서 먼저 고친 내용이 있어요 · 지금 입력은 그대로 두었으니 다시 눌러 주세요");
        return undefined;
      }
      toast(getApiErrorMessage(error, "기획을 저장하지 못했어요"));
      return undefined;
    }
  };

  const onBack = async () => {
    if (dirty && !busy) {
      const saved = await persist();
      if (saved) toast("작성 중으로 저장했어요 · 조각비책에서 이어 쓸 수 있어요");
    }
    goBack();
  };

  const onLoad = async (entry: GuideListEntry) => {
    setLoadOpen(false);
    setLoading(true);
    try {
      const loaded = await fetchGuideAnalysis(entry.id);
      // 불러온 입력은 지금 기획에 채운다 (불러온 기획 자체는 바꾸지 않는다)
      setDraft({ ...loaded.draft, proposalId: draft.proposalId ?? loaded.draft.proposalId });
      setPriceOpen(hasPricing(loaded.draft));
    } catch (error) {
      toast(getApiErrorMessage(error, "기획을 불러오지 못했어요"));
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async () => {
    if (!ready || priceError) {
      setShowErrors(true);
      if (priceError) setPriceOpen(true);
      return;
    }
    const saved = await persist();
    if (!saved) return;
    try {
      const started = await run.mutateAsync({ id: saved.id, version: saved.version });
      router.replace({
        pathname: "/artist/plan/[planId]/analyzing",
        params: { planId: saved.id, poll: String(started.pollSeconds) },
      });
    } catch (error) {
      toast(getApiErrorMessage(error, "분석을 시작하지 못했어요"));
    }
  };

  const required = (filled: boolean) => (showErrors && !filled ? "입력해 주세요" : undefined);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title={existing ? "기획 이어 쓰기" : "새 기획"}
        onBack={onBack}
        right={
          <Pressable
            onPress={() => setLoadOpen(true)}
            hitSlop={8}
            accessibilityLabel={t("지난 기획 불러오기")}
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
              {t("{{name}}님의 제안에서 채웠어요", { name: proposal.fanNickname })}
            </Text>
            <Text className="mt-0.5 text-[12px] text-sub">
              {t("{{goods}} · 희망 {{price}}", {
                goods: t(GOODS_TYPE_LABEL[proposal.goodsType]),
                price: proposal.priceLabel,
              })}
            </Text>
          </View>
        )}
        {existing?.status === "failed" && (
          <View className="mt-4 rounded-xl bg-[#FBEAE6] px-4 py-3">
            <Text className="text-[13px] leading-[19px]">
              {existing.failure?.message || "지난 분석을 완료하지 못했어요"}
            </Text>
          </View>
        )}

        <FormSection
          title="작품명"
          badge={proposalBadge}
          error={required(Boolean(draft.artworkTitle.trim()))}
        >
          <FormInput
            value={draft.artworkTitle}
            onChangeText={(value) => update({ artworkTitle: value.slice(0, WORK_TITLE_MAX) })}
            placeholder="예: 달토끼"
            accessibilityLabel={t("작품명")}
          />
        </FormSection>

        <FormSection
          title="작품 설명"
          badge={proposalBadge}
          error={required(Boolean(draft.description.trim()))}
        >
          <FormInput
            value={draft.description}
            onChangeText={(value) => update({ description: value.slice(0, WORK_DESCRIPTION_MAX) })}
            placeholder="어떤 작품인지 한두 문장으로"
            multiline
            accessibilityLabel={t("작품 설명")}
          />
        </FormSection>

        <FormSection
          title="만들 굿즈"
          badge={proposalBadge}
          error={required(Boolean(draft.goodsType))}
        >
          <View className="flex-row flex-wrap gap-2">
            {(Object.keys(GOODS_TYPE_LABEL) as GoodsType[]).map((type) => (
              <Chip
                key={type}
                label={GOODS_TYPE_LABEL[type]}
                selected={draft.goodsType === type}
                onPress={() => update({ goodsType: type })}
              />
            ))}
          </View>
        </FormSection>

        <FormSection
          title="작품 장르"
          note={t("최대 {{n}}개", { n: GENRE_MAX })}
          error={required(draft.genres.length > 0)}
        >
          <View className="flex-row flex-wrap gap-2">
            {CONTENT_GENRES.map((genre) => (
              <Chip
                key={genre}
                label={GENRE_LABEL[genre]}
                selected={draft.genres.includes(genre)}
                onPress={() => toggleGenre(genre)}
              />
            ))}
          </View>
        </FormSection>

        <FormSection title="콘셉트" error={required(Boolean(draft.concept.trim()))}>
          <FormInput
            value={draft.concept}
            onChangeText={(value) => update({ concept: value.slice(0, CONCEPT_MAX) })}
            placeholder="예: 귀엽고 전통적인 분위기"
            accessibilityLabel={t("콘셉트")}
          />
        </FormSection>

        <FormSection title="판매 희망 나라" error={required(draft.countries.length > 0)}>
          <View className="flex-row flex-wrap gap-2">
            {ARRIVAL_COUNTRIES.map((code) => (
              <Chip
                key={code}
                label={COUNTRY_LABEL[code]}
                selected={draft.countries.includes(code)}
                onPress={() => toggleCountry(code)}
              />
            ))}
          </View>
        </FormSection>

        <FormSection
          title="타깃 나이대"
          required={false}
          note="선택"
          hint="비워 두면 작품 설명을 보고 짐작해서 분석해요"
        >
          <View className="flex-row flex-wrap gap-2">
            {AGE_GROUPS.map((age) => (
              <Chip
                key={age}
                label={AGE_GROUP_LABEL[age]}
                selected={draft.ageGroups.includes(age)}
                onPress={() => toggleAge(age)}
              />
            ))}
          </View>
        </FormSection>

        <FormSection title="타깃 성별" required={false} note="선택">
          <View className="flex-row flex-wrap gap-2">
            <Chip
              label="무관"
              selected={!draft.gender}
              onPress={() => update({ gender: undefined })}
            />
            {(Object.keys(GENDER_LABEL) as TargetGender[]).map((gender) => (
              <Chip
                key={gender}
                label={GENDER_LABEL[gender]}
                selected={draft.gender === gender}
                onPress={() => update({ gender })}
              />
            ))}
          </View>
        </FormSection>

        <Pressable
          onPress={() => setPriceOpen((prev) => !prev)}
          className="mt-7 flex-row items-center justify-between"
          accessibilityRole="button"
          accessibilityState={{ expanded: priceOpen }}
          accessibilityLabel={t("가격 · 수량도 검토받기")}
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
                value={withComma(draft.cost)}
                onChangeText={(value) => update({ cost: onlyDigits(value) })}
                placeholder="예: 5,000"
                prefix="₩"
                numeric
                accessibilityLabel={t("제작 원가")}
              />
            </FormSection>
            <FormSection title="판매 가격 (개당)" required={false}>
              <FormInput
                value={withComma(draft.price)}
                onChangeText={(value) => update({ price: onlyDigits(value) })}
                placeholder="예: 12,000"
                prefix="₩"
                numeric
                accessibilityLabel={t("판매 가격")}
              />
            </FormSection>
            <FormSection title="최소 제작 수량" required={false}>
              <FormInput
                value={draft.minQuantity}
                onChangeText={(value) => update({ minQuantity: onlyDigits(value) })}
                placeholder="예: 30"
                suffix="개"
                numeric
                accessibilityLabel={t("최소 제작 수량")}
              />
            </FormSection>
            <FormSection
              title="판 제작비 (한 번)"
              required={false}
              note="선택"
              hint="판 · 금형처럼 한 번만 드는 비용이에요 · 없으면 0, 모르면 비워 두세요"
              error={showErrors ? priceError : undefined}
            >
              <FormInput
                value={withComma(draft.fixedCost)}
                onChangeText={(value) => update({ fixedCost: onlyDigits(value) })}
                placeholder="예: 150,000"
                prefix="₩"
                numeric
                accessibilityLabel={t("판 제작비")}
              />
            </FormSection>
          </>
        )}
      </ScrollView>

      <View className="px-5 pb-3 pt-2">
        <Button
          label={busy ? "비책을 요청하고 있어요" : "비책 받기"}
          disabled={busy}
          onPress={onSubmit}
        />
      </View>

      <GuideLoadSheet
        visible={loadOpen}
        excludeId={planId}
        onClose={() => setLoadOpen(false)}
        onSelect={onLoad}
      />
      <GuideLoadingCard
        visible={loading}
        title="지난 기획 불러오는 중이에요"
        description={"작품명 · 설명 · 굿즈 · 장르 · 나라를\n채우고 있어요"}
      />
    </SafeAreaView>
  );
}
