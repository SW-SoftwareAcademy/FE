import { router, useLocalSearchParams } from "expo-router";
import { CalendarDays } from "lucide-react-native";

import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import { SHIPPING_COUNTRIES, SURVEY_PHOTO_MAX } from "@/features/artistSurvey/constants";
import {
  emptySurveyDraft,
  isSurveyDraftDirty,
  isSurveyDraftValid,
  onlyDigits,
  type SurveyFormDraft,
  tierErrors,
  withComma,
  ZERO_PRICE_ERROR,
} from "@/features/artistSurvey/lib/surveyForm";
import { useOpenSurvey } from "@/features/artistSurvey/hooks/useArtistSurvey";
import { useReceivedProposal } from "@/features/studio/hooks/useReceivedProposals";
import type { ReceivedProposal } from "@/features/studio/types";
import { getApiErrorMessage, toApiError } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import { FormInput, FormSection } from "@/shared/components/ui/FormSection";
import CountryApprox from "@/shared/components/ui/CountryApprox";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import DatePickerSheet, {
  formatDateKey,
  tomorrowKey,
} from "@/shared/components/ui/DatePickerSheet";
import PhotoPicker from "@/shared/components/ui/PhotoPicker";
import Text from "@/shared/components/ui/Text";
import useCountryName from "@/shared/hooks/useCountryName";
import useLeaveGuard from "@/shared/hooks/useLeaveGuard";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

// 제안에서 시작하면 제안 내용을 받은 뒤 폼을 채운다
export default function ArtistSurveyNew() {
  const { proposalId } = useLocalSearchParams<{ proposalId?: string }>();
  const { data, isPending } = useReceivedProposal(proposalId);

  if (proposalId && isPending) return <SafeAreaView className="flex-1 bg-paper" />;
  return <SurveyNewForm proposal={data?.proposal} />;
}

function SurveyNewForm({ proposal }: { proposal: ReceivedProposal | undefined }) {
  const t = useT();
  const countryNameOf = useCountryName();
  const openSurvey = useOpenSurvey();
  const showToast = useToastStore((state) => state.show);

  const [initial] = useState<SurveyFormDraft>(() => ({
    ...emptySurveyDraft(),
    ...(proposal && {
      title: `${proposal.artworkTitle} ${GOODS_TYPE_LABEL[proposal.goodsType]}`,
      goodsType: proposal.goodsType,
    }),
  }));
  const [draft, setDraft] = useState<SurveyFormDraft>(initial);
  const [dateOpen, setDateOpen] = useState(false);

  const update = (patch: Partial<SurveyFormDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  const updateTier = (index: number, key: "quantity" | "price", value: string) =>
    setDraft((prev) => ({
      ...prev,
      tiers: prev.tiers.map((tier, i) =>
        i === index ? { ...tier, [key]: onlyDigits(value) } : tier,
      ),
    }));

  const errors = tierErrors(draft.tiers);
  const valid = isSurveyDraftValid(draft);
  const dirty = isSurveyDraftDirty(draft, initial);

  // 화면 뒤로 버튼 · 기기 뒤로 가기 · 스와이프 모두 작성 중이면 확인
  const { leaveOpen, onBack, cancelLeave, confirmLeave, leave } = useLeaveGuard(dirty);

  const submit = async () => {
    // 0원 단가는 제출 전에 막고 안내한다
    if (draft.tiers.some((tier) => tier.price !== "" && Number(tier.price) <= 0)) {
      showToast(ZERO_PRICE_ERROR);
      return;
    }
    if (!valid || !draft.goodsType || !draft.deadline || openSurvey.isPending) return;
    try {
      await openSurvey.mutateAsync({ draft, proposalId: proposal?.id });
      showToast("수요조사를 열었어요 · 팔로워에게 알림이 가요");
      leave(() => router.dismissTo({ pathname: "/artist/studio", params: { tab: "ships" } }));
    } catch (error) {
      // 400 입력 검증 실패는 원시 서버 문구 대신 입력 확인 안내
      showToast(
        toApiError(error).status === 400
          ? "입력한 단가·수량·금액을 다시 확인해 주세요"
          : getApiErrorMessage(error, "수요조사를 열지 못했어요"),
      );
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="수요조사 열기" onBack={onBack} />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        {proposal && (
          <View className="mt-2 rounded-xl bg-tint px-4 py-3">
            <Text className="font-medium text-[14px]">
              {t("{{name}}님의 제안에서 채웠어요", { name: proposal.fanNickname })}
            </Text>
            <Text className="mt-0.5 text-[12px] text-sub">
              {t("{{goods}} · 희망 {{price}} · {{country}}", {
                goods: t(GOODS_TYPE_LABEL[proposal.goodsType]),
                price: proposal.priceLabel,
                country: countryNameOf(proposal.countryCode) || proposal.countryLabel,
              })}
            </Text>
          </View>
        )}

        <FormSection title="사진">
          <PhotoPicker
            max={SURVEY_PHOTO_MAX}
            value={draft.photos}
            onChange={(photos) => update({ photos })}
          />
        </FormSection>

        <FormSection title="굿즈 이름">
          <FormInput
            value={draft.title}
            onChangeText={(title) => update({ title })}
            placeholder="예: 달토끼 키링"
            accessibilityLabel={t("굿즈 이름")}
          />
        </FormSection>

        <FormSection title="굿즈 종류">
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
          title="예상 단가 (수량 구간)"
          error={errors.find(Boolean)}
          hint="팬에게는 예상 단가로만 보여요 · 공동제작을 열 때 확정해요"
        >
          <View className="gap-2.5">
            {draft.tiers.map((tier, index) => (
              <View key={index} className="flex-row items-center gap-2">
                <FormInput
                  value={tier.quantity}
                  onChangeText={(value) => updateTier(index, "quantity", value)}
                  numeric
                  error={Boolean(errors[index]?.startsWith("수량"))}
                  className="w-[76px]"
                  accessibilityLabel={t("{{n}}번째 구간 수량", { n: index + 1 })}
                />
                <Text className="text-[13px] text-sub">개부터</Text>
                <FormInput
                  value={withComma(tier.price)}
                  onChangeText={(value) => updateTier(index, "price", value)}
                  placeholder="단가"
                  prefix="₩"
                  numeric
                  error={Boolean(errors[index]?.startsWith("단가"))}
                  className="flex-1"
                  accessibilityLabel={t("{{n}}번째 구간 단가", { n: index + 1 })}
                />
              </View>
            ))}
            {/* 구간별 단가를 나라별 통화로 (수요조사는 나라를 고르지 않아 세 나라 모두) */}
            <View className="gap-0.5">
              {draft.tiers.map((tier, index) => (
                <CountryApprox
                  key={index}
                  won={Number(tier.price)}
                  countries={SHIPPING_COUNTRIES}
                  label={t("{{n}}개부터", { n: Number(tier.quantity) || 0 })}
                />
              ))}
            </View>
          </View>
        </FormSection>

        <FormSection
          title="목표 금액 (모든 나라 합계)"
          hint="응답 수량 × 예상 단가가 이 금액을 넘으면 공동제작으로 열기 좋아요"
        >
          <FormInput
            value={withComma(draft.targetAmount)}
            onChangeText={(value) => update({ targetAmount: onlyDigits(value) })}
            placeholder="목표 금액"
            prefix="₩"
            numeric
            accessibilityLabel={t("목표 금액")}
          />
          <CountryApprox
            won={Number(draft.targetAmount)}
            countries={SHIPPING_COUNTRIES}
            className="mt-1.5"
          />
        </FormSection>

        <FormSection title="1인 최대 수량">
          <FormInput
            value={draft.maxPerPerson}
            onChangeText={(value) => update({ maxPerPerson: onlyDigits(value) })}
            placeholder="예: 5"
            suffix="개"
            numeric
            accessibilityLabel={t("1인 최대 수량")}
          />
        </FormSection>

        <FormSection
          title="마감일"
          hint="수요조사는 결제가 아니에요 · 응답한 팬은 마감 전까지 바꿀 수 있어요"
        >
          <Pressable
            onPress={() => setDateOpen(true)}
            className="h-12 flex-row items-center justify-between rounded-xl border border-line bg-card px-4"
            accessibilityRole="button"
            accessibilityLabel={t("마감일 고르기")}
          >
            <Text className={`text-[15px] ${draft.deadline ? "text-ink" : "text-sub"}`}>
              {draft.deadline ? formatDateKey(draft.deadline) : "날짜를 골라 주세요"}
            </Text>
            <CalendarDays size={22} color={colors.sub} />
          </Pressable>
        </FormSection>

        <Button
          label={openSurvey.isPending ? "여는 중…" : "수요조사 열기"}
          className="mt-8"
          disabled={!valid || openSurvey.isPending}
          onPress={submit}
        />
      </ScrollView>

      <DatePickerSheet
        key={dateOpen ? "open" : "closed"}
        visible={dateOpen}
        title="마감일"
        value={draft.deadline}
        minDate={tomorrowKey()}
        onClose={() => setDateOpen(false)}
        onSelect={(deadline) => {
          update({ deadline });
          setDateOpen(false);
        }}
      />
      <ConfirmDialog
        visible={leaveOpen}
        title="작성을 그만할까요?"
        description="입력한 내용은 저장되지 않아요"
        cancelLabel="계속 쓰기"
        confirmLabel="나가기"
        destructive
        onCancel={cancelLeave}
        onConfirm={confirmLeave}
      />
    </SafeAreaView>
  );
}
