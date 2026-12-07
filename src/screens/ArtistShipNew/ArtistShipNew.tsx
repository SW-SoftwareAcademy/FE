import { router, useLocalSearchParams } from "expo-router";
import { CalendarDays, FileDown } from "lucide-react-native";
import { type ComponentRef, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import { onlyDigits, withComma } from "@/features/artistSurvey/lib/surveyForm";
import useArtistSurvey from "@/features/artistSurvey/hooks/useArtistSurvey";
import type { ArtistSurvey } from "@/features/artistSurvey/types";
import { toRegisterPlan } from "@/features/guide/lib/toRegisterPlan";
import { fetchGuideAnalysis, useGuideAnalysis } from "@/features/guide/hooks/useGuideApi";
import type { GuideAnalysis, GuideListEntry } from "@/features/guide/types";
import GuideLoadingCard from "@/features/shipRegister/components/GuideLoadingCard";
import GuidePlanSheet from "@/features/shipRegister/components/GuidePlanSheet";
import {
  ARRIVAL_COUNTRIES,
  INTRO_LANG_LABEL,
  SHIP_PHOTO_MAX,
  SHIPPING_FEE_RANGE,
} from "@/features/shipRegister/constants";
import {
  draftFromPlan,
  draftFromSurvey,
  emptyShipDraft,
  ERROR_ORDER,
  isShipDraftDirty,
  targetHint,
  validateShipDraft,
} from "@/features/shipRegister/lib/shipForm";
import useRegisterShip from "@/features/shipRegister/hooks/useRegisterShip";
import {
  minShippingDateKey,
  registerPaymentDueKey,
} from "@/features/shipRegister/lib/shippingDate";
import { useShipPreviewStore } from "@/features/shipRegister/store/shipRegisterStore";
import type {
  ArrivalCountry,
  FilledField,
  IntroLang,
  ShipDraft,
  ShipDraftErrorKey,
} from "@/features/shipRegister/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import CountryApprox from "@/shared/components/ui/CountryApprox";
import DatePickerSheet, {
  formatDateKey,
  fromDateKey,
  tomorrowKey,
} from "@/shared/components/ui/DatePickerSheet";
import { FormInput, FormSection } from "@/shared/components/ui/FormSection";
import PhotoPicker from "@/shared/components/ui/PhotoPicker";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { tr, useT } from "@/shared/i18n";

const INTRO_LANGS: IntroLang[] = ["ko", "ja", "en"];

const EMPTY_DRAFT = emptyShipDraft();

const GOODS_INFO_ROWS = [
  { key: "size", label: "크기", placeholder: "예: 5 × 7cm" },
  { key: "material", label: "소재", placeholder: "예: 투명 아크릴 3T · 양면 인쇄" },
  { key: "composition", label: "구성", placeholder: "예: 키링 1개 + 볼체인 + 비닐 포장" },
] as const;

const monthDayLabel = (key: string) => {
  const date = fromDateKey(key);
  return tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() });
};

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="text-[13px] text-sub">{label}</Text>
      <Text className="flex-1 text-right font-medium text-[13px]" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

// 수요조사에서 열면 조사 결과를 받은 뒤 폼을 채운다
export default function ArtistShipNew() {
  const { surveyId, planId } = useLocalSearchParams<{ surveyId?: string; planId?: string }>();
  const { data: survey, isPending } = useArtistSurvey(surveyId);
  const planQuery = useGuideAnalysis(planId);

  if ((surveyId && isPending) || (planId && planQuery.isPending)) {
    return <SafeAreaView className="flex-1 bg-paper" />;
  }
  return <ShipNewForm survey={survey} plan={planQuery.data} />;
}

function ShipNewForm({ survey, plan }: { survey?: ArtistSurvey; plan?: GuideAnalysis }) {
  const t = useT();
  const registerShip = useRegisterShip();
  const showToast = useToastStore((state) => state.show);
  const setPreviewDraft = useShipPreviewStore((state) => state.setDraft);

  const [initial] = useState<ShipDraft>(() =>
    survey
      ? draftFromSurvey(survey)
      : plan
        ? draftFromPlan(emptyShipDraft(), toRegisterPlan(plan))
        : emptyShipDraft(),
  );
  const [draft, setDraft] = useState<ShipDraft>(initial);
  const [showErrors, setShowErrors] = useState(false);
  const [lang, setLang] = useState<IntroLang>("ja");
  const [dateOpen, setDateOpen] = useState<"deadline" | "shipping" | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideLoading, setGuideLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [sectionY, setSectionY] = useState<Partial<Record<ShipDraftErrorKey, number>>>({});

  const errors = showErrors ? validateShipDraft(draft) : {};
  // 결제 마감 날짜 (모집 마감일을 아직 안 골랐으면 내일 마감 기준)
  const paymentDueKey = registerPaymentDueKey(draft.deadline ?? tomorrowKey());
  const dirty = isShipDraftDirty(draft, initial);
  const sourceKind = draft.source?.kind;
  const badgeText = sourceKind === "survey" ? "수요조사에서 가져옴" : "비책에서 가져옴";
  const badge = (field: FilledField) => (draft.filled.includes(field) ? badgeText : undefined);

  const update = (patch: Partial<ShipDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  const trackY =
    (key: ShipDraftErrorKey) => (event: { nativeEvent: { layout: { y: number } } }) => {
      setSectionY((prev) => ({ ...prev, [key]: event.nativeEvent.layout.y }));
    };
  const toggleCountry = (code: ArrivalCountry) =>
    update({
      countries: draft.countries.includes(code)
        ? draft.countries.filter((item) => item !== code)
        : ARRIVAL_COUNTRIES.filter((item) => item === code || draft.countries.includes(item)),
    });

  const onBack = () => (dirty ? setLeaveOpen(true) : goBack());

  const onSelectPlan = async (entry: GuideListEntry) => {
    setGuideOpen(false);
    setGuideLoading(true);
    try {
      const loaded = await fetchGuideAnalysis(entry.id);
      setDraft((prev) => draftFromPlan(prev, toRegisterPlan(loaded)));
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (error) {
      showToast(getApiErrorMessage(error, "조각비책을 불러오지 못했어요"));
    } finally {
      setGuideLoading(false);
    }
  };

  const onSubmit = () => {
    const found = validateShipDraft(draft);
    const first = ERROR_ORDER.find((key) => found[key]);
    if (first) {
      setShowErrors(true);
      scrollRef.current?.scrollTo({ y: Math.max(0, (sectionY[first] ?? 0) - 24) });
      return;
    }
    setConfirmOpen(true);
  };

  const onConfirm = async () => {
    if (!draft.goodsType || !draft.deadline || !draft.shippingDate || registerShip.isPending) {
      return;
    }
    try {
      const created = await registerShip.mutateAsync(draft);
      setConfirmOpen(false);
      router.replace({
        pathname: "/artist/ship/launched",
        params: {
          title: draft.title.trim(),
          deadline: draft.deadline,
          shipId: String(created.projectId ?? ""),
        },
      });
    } catch (error) {
      setConfirmOpen(false);
      showToast(getApiErrorMessage(error, "공동제작을 등록하지 못했어요"));
    }
  };

  // 원화 아래 나라별 참고 금액 (아직 나라를 안 골랐으면 세 나라 모두)
  const approxCountries = draft.countries.length > 0 ? draft.countries : ARRIVAL_COUNTRIES;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title="공동제작 등록"
        onBack={onBack}
        right={
          <Pressable
            onPress={() => setGuideOpen(true)}
            hitSlop={8}
            accessibilityLabel={t("조각비책에서 불러오기")}
          >
            <FileDown size={24} color={colors.ink} />
          </Pressable>
        }
      />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        {sourceKind && (
          <View className="mt-2 rounded-xl bg-tint px-4 py-3">
            <Text className="text-[13px] leading-[20px]">
              {sourceKind === "guide" ? "조각비책 결과로 채웠어요" : "수요조사 결과로 채웠어요"}
              {"\n"}등록 전에 자유롭게 고칠 수 있어요
            </Text>
          </View>
        )}

        <FormSection title="사진" error={errors.photos} onLayout={trackY("photos")}>
          <PhotoPicker
            max={SHIP_PHOTO_MAX}
            value={draft.photos}
            onChange={(photos) => update({ photos })}
          />
        </FormSection>

        <FormSection
          title="굿즈 이름"
          badge={badge("title")}
          error={errors.title}
          onLayout={trackY("title")}
        >
          <FormInput
            value={draft.title}
            onChangeText={(title) => update({ title })}
            placeholder="예: 달토끼 아크릴 키링"
            error={Boolean(errors.title)}
            accessibilityLabel={t("굿즈 이름")}
          />
        </FormSection>

        <FormSection
          title="굿즈 종류"
          badge={badge("goodsType")}
          error={errors.goodsType}
          onLayout={trackY("goodsType")}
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
          title="단가"
          badge={badge("price")}
          error={errors.price}
          onLayout={trackY("price")}
        >
          <FormInput
            value={withComma(draft.price)}
            onChangeText={(value) => update({ price: onlyDigits(value) })}
            placeholder="원화로 입력"
            prefix="₩"
            numeric
            error={Boolean(errors.price)}
            accessibilityLabel={t("단가")}
          />
          <CountryApprox won={Number(draft.price)} countries={approxCountries} className="mt-1.5" />
        </FormSection>

        <FormSection
          title="목표 금액 (모든 나라 합계)"
          badge={badge("targetAmount")}
          error={errors.targetAmount}
          hint={targetHint(draft)}
          onLayout={trackY("targetAmount")}
        >
          <FormInput
            value={withComma(draft.targetAmount)}
            onChangeText={(value) => update({ targetAmount: onlyDigits(value) })}
            placeholder="예: ₩360,000"
            prefix="₩"
            numeric
            error={Boolean(errors.targetAmount)}
            accessibilityLabel={t("목표 금액")}
          />
          <CountryApprox
            won={Number(draft.targetAmount)}
            countries={approxCountries}
            className="mt-1.5"
          />
        </FormSection>

        <FormSection
          title="1인 최대 수량"
          required={false}
          badge={badge("maxPerPerson")}
          hint="팬 한 명이 고를 수 있는 최대 개수 · 비워두면 제한 없음"
        >
          <FormInput
            value={draft.maxPerPerson}
            onChangeText={(value) => update({ maxPerPerson: onlyDigits(value) })}
            placeholder="예: 5"
            suffix="개"
            numeric
            accessibilityLabel={t("1인 최대 수량")}
          />
        </FormSection>

        <FormSection title="모집 마감일" error={errors.deadline} onLayout={trackY("deadline")}>
          <Pressable
            onPress={() => setDateOpen("deadline")}
            className={`h-12 flex-row items-center justify-between rounded-xl border bg-card px-4 ${errors.deadline ? "border-terra" : "border-line"}`}
            accessibilityRole="button"
            accessibilityLabel={t("모집 마감일 고르기")}
          >
            <Text className={`text-[15px] ${draft.deadline ? "text-ink" : "text-sub"}`}>
              {draft.deadline ? formatDateKey(draft.deadline) : "날짜를 골라 주세요"}
            </Text>
            <CalendarDays size={22} color={colors.sub} />
          </Pressable>
        </FormSection>

        <FormSection
          title="예상 발송일"
          error={errors.shippingDate}
          hint={t(
            "결제 마감({{date}}) 다음 날부터 고를 수 있어요 · USDC 안전결제의 발송 기한이 돼요",
            {
              date: monthDayLabel(paymentDueKey),
            },
          )}
          onLayout={trackY("shippingDate")}
        >
          <Pressable
            onPress={() => setDateOpen("shipping")}
            className={`h-12 flex-row items-center justify-between rounded-xl border bg-card px-4 ${errors.shippingDate ? "border-terra" : "border-line"}`}
            accessibilityRole="button"
            accessibilityLabel={t("예상 발송일 고르기")}
          >
            <Text className={`text-[15px] ${draft.shippingDate ? "text-ink" : "text-sub"}`}>
              {draft.shippingDate ? formatDateKey(draft.shippingDate) : "날짜를 골라 주세요"}
            </Text>
            <CalendarDays size={22} color={colors.sub} />
          </Pressable>
        </FormSection>

        <FormSection
          title="도착 가능 나라"
          badge={badge("countries")}
          error={errors.countries}
          onLayout={trackY("countries")}
        >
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
          {draft.countries.length > 0 && (
            <View className="mt-2.5 gap-1.5 rounded-xl bg-tint px-4 py-3.5">
              <Text className="font-medium text-[13px]">
                묶음 배송비는 나라별 수량 구간으로 JOGAKBO가 정해요
              </Text>
              {draft.countries.map((code) => (
                <View key={code} className="flex-row justify-between">
                  <Text className="text-[13px] text-sub">{COUNTRY_LABEL[code]}</Text>
                  <Text className="text-[13px] text-sub">{SHIPPING_FEE_RANGE[code]}</Text>
                </View>
              ))}
            </View>
          )}
        </FormSection>

        <FormSection title="굿즈 정보" error={errors.goodsInfo} onLayout={trackY("goodsInfo")}>
          <View className="gap-2">
            {GOODS_INFO_ROWS.map((row) => (
              <View key={row.key} className="flex-row items-center gap-3">
                <Text className="w-10 text-[14px] text-sub">{row.label}</Text>
                <FormInput
                  value={draft[row.key]}
                  onChangeText={(value) => update({ [row.key]: value })}
                  placeholder={row.placeholder}
                  error={Boolean(errors.goodsInfo) && !draft[row.key].trim()}
                  className="flex-1"
                  accessibilityLabel={t(row.label)}
                />
              </View>
            ))}
          </View>
        </FormSection>

        <FormSection
          title="K-Story · 이 굿즈에 담긴 한국 이야기"
          badge={badge("kStory")}
          error={errors.kStory}
          onLayout={trackY("kStory")}
        >
          <FormInput
            value={draft.kStory}
            onChangeText={(kStory) => update({ kStory })}
            placeholder="작품에 담긴 한국 이야기를 적어 주세요"
            multiline
            accessibilityLabel="K-Story"
          />
        </FormSection>

        <FormSection title="나라별 소개 문구" required={false} badge={badge("intro")}>
          <View className="flex-row gap-2">
            {INTRO_LANGS.map((key) => (
              <Chip
                key={key}
                label={INTRO_LANG_LABEL[key]}
                selected={lang === key}
                onPress={() => setLang(key)}
              />
            ))}
          </View>
          <FormInput
            value={draft.intro[lang]}
            onChangeText={(value) => update({ intro: { ...draft.intro, [lang]: value } })}
            placeholder={t("{{lang}} 소개 문구", { lang: INTRO_LANG_LABEL[lang] })}
            multiline
            className="mt-2"
            accessibilityLabel={t("{{lang}} 소개 문구", { lang: INTRO_LANG_LABEL[lang] })}
          />
        </FormSection>
      </ScrollView>

      <View className="flex-row gap-2.5 border-t border-line bg-paper px-5 pb-3 pt-3">
        <Button
          label="미리보기"
          variant="outline"
          className="w-[120px]"
          onPress={() => {
            setPreviewDraft(draft);
            router.push("/artist/ship/preview");
          }}
        />
        <Button
          label="등록하기"
          className="flex-1"
          disabled={!isShipDraftDirty(draft, EMPTY_DRAFT)}
          onPress={onSubmit}
        />
      </View>

      <DatePickerSheet
        key={dateOpen ?? "closed"}
        visible={dateOpen !== null}
        title={dateOpen === "shipping" ? "예상 발송일" : "모집 마감일"}
        value={dateOpen === "shipping" ? draft.shippingDate : draft.deadline}
        minDate={dateOpen === "shipping" ? minShippingDateKey(paymentDueKey) : tomorrowKey()}
        onClose={() => setDateOpen(null)}
        onSelect={(date) => {
          update(dateOpen === "shipping" ? { shippingDate: date } : { deadline: date });
          setDateOpen(null);
        }}
      />
      <GuidePlanSheet
        visible={guideOpen}
        onClose={() => setGuideOpen(false)}
        onSelect={onSelectPlan}
      />
      <GuideLoadingCard visible={guideLoading} />
      <ConfirmDialog
        visible={confirmOpen}
        title="이대로 등록할까요"
        cancelLabel="다시 확인"
        confirmLabel={registerShip.isPending ? "등록 중…" : "등록하기"}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onConfirm}
      >
        <View className="mt-4 gap-2.5 rounded-xl bg-tint px-4 py-3.5">
          <SummaryRow label="굿즈" value={draft.title} />
          <SummaryRow label="단가" value={`₩${withComma(draft.price)}`} />
          <SummaryRow
            label="목표 금액"
            value={`₩${withComma(draft.targetAmount)}${draft.maxPerPerson ? t(" · 1인 최대 {{n}}개", { n: draft.maxPerPerson }) : ""}`}
          />
          <SummaryRow
            label="도착 나라"
            value={draft.countries.map((code) => t(COUNTRY_LABEL[code])).join(" · ")}
          />
          <SummaryRow label="마감" value={draft.deadline ? monthDayLabel(draft.deadline) : ""} />
          <SummaryRow
            label="예상 발송"
            value={draft.shippingDate ? monthDayLabel(draft.shippingDate) : ""}
          />
        </View>
        <Text className="mt-3 text-[12px] text-sub">
          등록 후에는 단가와 목표 금액을 바꿀 수 없어요
        </Text>
      </ConfirmDialog>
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
