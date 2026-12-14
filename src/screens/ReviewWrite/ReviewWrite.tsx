import { zodResolver } from "@hookform/resolvers/zod";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ReviewChoiceGroup from "@/features/review/components/ReviewChoiceGroup";
import PhotoPicker from "@/shared/components/ui/PhotoPicker";
import {
  REVIEW_MAX_LENGTH,
  REVIEW_MIN_LENGTH,
  REVIEW_PHOTO_MAX,
  REVIEW_QUESTIONS,
} from "@/features/review/constants";
import { type ReviewFormValues, reviewSchema } from "@/features/review/schema";
import useParticipationReview, {
  useSubmitReview,
} from "@/features/review/hooks/useParticipationReview";
import {
  reviewSubmitErrorMessage,
  toReviewFormValues,
} from "@/features/review/lib/reviewSubmission";
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import type { Ticket } from "@/features/ticket/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { ticketCountryLabel } from "@/features/ticket/lib/toTicket";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const DEFAULT_VALUES: ReviewFormValues = {
  goods: "",
  schedule: "",
  communication: "",
  content: "",
  photos: [],
};

// written 이면 서버에 저장된 후기를 같은 화면에 읽기 전용으로 보여준다
function ReviewForm({
  ticket,
  written = false,
  initialValues = DEFAULT_VALUES,
}: {
  ticket: Ticket;
  written?: boolean;
  initialValues?: ReviewFormValues;
}) {
  const t = useT();
  const { item, meta } = ticket;
  const review = useSubmitReview(ticket.id);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });
  const contentLength = useWatch({ control, name: "content" }).trim().length;
  const canSubmit = isValid && !written && !review.isPending;

  // 저장이 성공했을 때만 작성 완료로 안내한다 (작가 알림은 보내지 않는다)
  const submit = handleSubmit(async (values) => {
    if (written || review.isPending) return;
    try {
      await review.submit(values);
      useToastStore.getState().show("탑승 후기를 남겼어요");
      router.back();
    } catch (error) {
      useToastStore.getState().show(reviewSubmitErrorMessage(error));
    }
  });

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row items-center gap-3 rounded-xl bg-card px-3 py-3">
          <Image
            source={item.image}
            contentFit={item.imageFit}
            style={{ width: 52, height: 52, borderRadius: 8, backgroundColor: colors.tint }}
          />
          <View className="flex-1">
            <Text className="font-bold text-[15px]" numberOfLines={1}>
              {item.title}
            </Text>
            <Text className="mt-0.5 text-[12px] text-sub">
              {t("{{name}} 작가", { name: item.artistName })} · {ticketCountryLabel(ticket)} ·{" "}
              {meta.option ? `${meta.option} ` : ""}
              {t("{{n}}개", { n: item.myQuantity ?? 0 })}
            </Text>
          </View>
        </View>

        <Text className="mt-7 font-bold text-[18px]">이번 배는 어땠나요?</Text>
        <View className="mt-4 gap-5">
          {REVIEW_QUESTIONS.map((question) => (
            <Controller
              key={question.key}
              control={control}
              name={question.key}
              render={({ field }) => (
                <ReviewChoiceGroup
                  label={question.label}
                  question={question.question}
                  options={question.options}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={written}
                />
              )}
            />
          ))}
        </View>

        <View className="mt-8 flex-row items-end justify-between">
          <Text className="font-bold text-[18px]">후기를 남겨 주세요</Text>
          <Text
            className={`text-[12px] ${contentLength >= REVIEW_MIN_LENGTH ? "text-sub" : "text-terra"}`}
          >
            {contentLength}/{REVIEW_MAX_LENGTH}
          </Text>
        </View>
        <Controller
          control={control}
          name="content"
          render={({ field }) => (
            <TextInput
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={!written}
              multiline
              maxLength={REVIEW_MAX_LENGTH}
              placeholder={t(
                "굿즈 품질, 배송, 작가님과의 소통은 어땠나요?\n{{n}}자 이상 써 주세요",
                {
                  n: REVIEW_MIN_LENGTH,
                },
              )}
              placeholderTextColor={colors.muted}
              className="mt-3 min-h-[140px] rounded-xl border border-line bg-card px-4 py-3.5 font-regular text-[14px] leading-[21px] text-ink"
              style={[NO_FONT_PADDING, { textAlignVertical: "top" }]}
            />
          )}
        />

        <View className="mt-8 flex-row items-center gap-2">
          <Text className="font-bold text-[18px]">사진</Text>
          <Text className="text-[13px] text-sub">
            {t("(선택) 최대 {{n}}장", { n: REVIEW_PHOTO_MAX })}
          </Text>
        </View>
        <View className="mt-3">
          <Controller
            control={control}
            name="photos"
            render={({ field }) => (
              <PhotoPicker
                max={REVIEW_PHOTO_MAX}
                value={field.value}
                onChange={field.onChange}
                readOnly={written}
              />
            )}
          />
        </View>

        <View className="mt-8 rounded-xl bg-tint px-4 py-3.5">
          <Text className="text-[12px] leading-[19px] text-sub">
            · 작성한 후기는 작가 프로필과 공동제작 상세의 탑승 후기에 공개돼요{"\n"}· 굿즈와
            관계없는 내용이나 욕설이 담긴 후기는 숨겨질 수 있어요
          </Text>
        </View>
      </ScrollView>
      <View className="border-t border-line bg-paper px-5 pb-3 pt-3">
        <Pressable
          onPress={() => submit()}
          disabled={!canSubmit}
          className={`h-[52px] items-center justify-center rounded-[10px] ${canSubmit ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"}`}
        >
          <Text className={`font-bold text-[16px] ${canSubmit ? "text-white" : "text-sub"}`}>
            {written
              ? "탑승 후기를 남겼어요"
              : review.isPending
                ? "등록하고 있어요"
                : "후기 등록하기"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

export default function ReviewWrite() {
  const { ticketId = "" } = useLocalSearchParams<{ ticketId: string }>();
  const { tickets, isPending } = useMyTickets();
  const ticket = tickets.find(({ id }) => id === ticketId);
  // 작성 여부는 서버 상태로 정한다 (앱을 다시 켜도 유지)
  const reviewState = useParticipationReview(ticketId);
  const state = reviewState.data;
  const message = !ticket
    ? "뱃표를 찾을 수 없어요"
    : reviewState.isError
      ? reviewState.error?.status === 404
        ? "뱃표를 찾을 수 없어요"
        : "후기 정보를 불러오지 못했어요"
      : state && !state.written && !state.canWrite
        ? "지금은 이 뱃표에 후기를 남길 수 없어요"
        : undefined;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="탑승 후기 쓰기" />
      {isPending || (ticket && reviewState.isPending) ? (
        <View className="gap-4 px-5 pt-3">
          <Skeleton height={76} radius={12} />
          <Skeleton height={240} radius={12} />
        </View>
      ) : ticket && !message ? (
        <ReviewForm
          key={state?.written ? "written" : "new"}
          ticket={ticket}
          written={state?.written}
          initialValues={state?.written ? toReviewFormValues(state) : DEFAULT_VALUES}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">{message}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
