import { router, useLocalSearchParams } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import type { ReactNode } from "react";
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import { SURVEY_PHOTO_MAX } from "@/features/artistSurvey/constants";
import {
  emptySurveyDraft,
  isSurveyDraftDirty,
  isSurveyDraftValid,
  onlyDigits,
  type SurveyFormDraft,
  tierErrors,
  withComma,
} from "@/features/artistSurvey/lib/surveyForm";
import { useArtistSurveyStore } from "@/features/artistSurvey/store/artistSurveyStore";
import { toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import { useReceivedProposals } from "@/features/studio/store/proposalBoxStore";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import DatePickerSheet, { formatDateKey, toDateKey } from "@/shared/components/ui/DatePickerSheet";
import PhotoPicker from "@/shared/components/ui/PhotoPicker";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

const tomorrowKey = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return toDateKey(date);
};

function Section({
  title,
  hint,
  error,
  children,
}: {
  title: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View className="mt-6">
      <View className="flex-row items-center gap-1.5">
        <Text className="font-bold text-[15px]">{title}</Text>
        <Text className="text-[12px] text-sub">필수</Text>
      </View>
      <View className="mt-2.5">{children}</View>
      {error && <Text className="mt-1.5 text-[12px] text-terra">{error}</Text>}
      {hint && <Text className="mt-1.5 text-[12px] leading-[18px] text-sub">{hint}</Text>}
    </View>
  );
}

function Field({
  value,
  onChangeText,
  placeholder,
  prefix,
  suffix,
  numeric = false,
  error = false,
  className = "",
  accessibilityLabel,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  numeric?: boolean;
  error?: boolean;
  className?: string;
  accessibilityLabel?: string;
}) {
  return (
    <View
      className={`h-12 flex-row items-center rounded-xl border bg-card px-4 ${error ? "border-terra" : "border-line"} ${className}`}
    >
      {prefix && value.length > 0 && <Text className="text-[15px]">{prefix}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.sub}
        keyboardType={numeric ? "number-pad" : "default"}
        accessibilityLabel={accessibilityLabel}
        className="flex-1 text-[15px] text-ink"
        style={{ fontFamily: fonts.regular, paddingVertical: 0, minWidth: 0 }}
      />
      {suffix && <Text className="text-[13px] text-sub">{suffix}</Text>}
    </View>
  );
}

export default function ArtistSurveyNew() {
  const { proposalId } = useLocalSearchParams<{ proposalId?: string }>();
  const proposals = useReceivedProposals();
  const proposal = proposals.find((item) => item.id === proposalId);
  const openSurvey = useArtistSurveyStore((state) => state.open);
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
  const [leaveOpen, setLeaveOpen] = useState(false);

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

  const onBack = () => (dirty ? setLeaveOpen(true) : goBack());

  const submit = () => {
    if (!valid || !draft.goodsType || !draft.deadline) return;
    openSurvey({
      id: `survey-${Date.now()}`,
      title: draft.title.trim(),
      image: draft.photos[0],
      goodsType: draft.goodsType,
      tiers: draft.tiers.map((tier) => ({
        minQuantity: Number(tier.quantity),
        price: Number(tier.price),
      })),
      targetAmount: Number(draft.targetAmount),
      maxPerPerson: Number(draft.maxPerPerson),
      deadline: draft.deadline,
      createdAt: toDateKey(new Date()),
      status: "open",
      responses: [],
    });
    showToast("수요조사를 열었어요 · 팔로워에게 알림이 가요");
    router.dismissTo({ pathname: "/artist/studio", params: { tab: "ships" } });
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
              {proposal.fanNickname}님의 제안에서 채웠어요
            </Text>
            <Text className="mt-0.5 text-[12px] text-sub">
              {GOODS_TYPE_LABEL[proposal.goodsType]} · 희망 {proposal.priceLabel} ·{" "}
              {proposal.countryLabel}
            </Text>
          </View>
        )}

        <Section title="사진">
          <PhotoPicker
            max={SURVEY_PHOTO_MAX}
            value={draft.photos}
            onChange={(photos) => update({ photos })}
          />
        </Section>

        <Section title="굿즈 이름">
          <Field
            value={draft.title}
            onChangeText={(title) => update({ title })}
            placeholder="예: 달토끼 키링"
            accessibilityLabel="굿즈 이름"
          />
        </Section>

        <Section title="굿즈 종류">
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
        </Section>

        <Section
          title="예상 단가 (수량 구간)"
          error={errors.find(Boolean)}
          hint="팬에게는 예상 단가로만 보여요 · 공동제작을 열 때 확정해요"
        >
          <View className="gap-2.5">
            {draft.tiers.map((tier, index) => (
              <View key={index} className="flex-row items-center gap-2">
                <Field
                  value={tier.quantity}
                  onChangeText={(value) => updateTier(index, "quantity", value)}
                  numeric
                  error={Boolean(errors[index]?.startsWith("수량"))}
                  className="w-[76px]"
                  accessibilityLabel={`${index + 1}번째 구간 수량`}
                />
                <Text className="text-[13px] text-sub">개부터</Text>
                <Field
                  value={withComma(tier.price)}
                  onChangeText={(value) => updateTier(index, "price", value)}
                  placeholder="단가"
                  prefix="₩"
                  numeric
                  error={Boolean(errors[index]?.startsWith("단가"))}
                  className="flex-1"
                  accessibilityLabel={`${index + 1}번째 구간 단가`}
                />
              </View>
            ))}
          </View>
        </Section>

        <Section
          title="목표 금액 (모든 나라 합계)"
          hint="응답 수량 × 예상 단가가 이 금액을 넘으면 공동제작으로 열기 좋아요"
        >
          <Field
            value={withComma(draft.targetAmount)}
            onChangeText={(value) => update({ targetAmount: onlyDigits(value) })}
            placeholder="목표 금액"
            prefix="₩"
            suffix={draft.targetAmount ? toApproxUsd(Number(draft.targetAmount)) : undefined}
            numeric
            accessibilityLabel="목표 금액"
          />
        </Section>

        <Section title="1인 최대 수량">
          <Field
            value={draft.maxPerPerson}
            onChangeText={(value) => update({ maxPerPerson: onlyDigits(value) })}
            placeholder="예: 5"
            suffix="개"
            numeric
            accessibilityLabel="1인 최대 수량"
          />
        </Section>

        <Section
          title="마감일"
          hint="수요조사는 결제가 아니에요 · 응답한 팬은 마감 전까지 바꿀 수 있어요"
        >
          <Pressable
            onPress={() => setDateOpen(true)}
            className="h-12 flex-row items-center justify-between rounded-xl border border-line bg-card px-4"
            accessibilityRole="button"
            accessibilityLabel="마감일 고르기"
          >
            <Text className={`text-[15px] ${draft.deadline ? "text-ink" : "text-sub"}`}>
              {draft.deadline ? formatDateKey(draft.deadline) : "날짜를 골라 주세요"}
            </Text>
            <CalendarDays size={22} color={colors.sub} />
          </Pressable>
        </Section>

        <Button label="수요조사 열기" className="mt-8" disabled={!valid} onPress={submit} />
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
        onCancel={() => setLeaveOpen(false)}
        onConfirm={() => {
          setLeaveOpen(false);
          goBack();
        }}
      />
    </SafeAreaView>
  );
}
