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
import { useReviewStore } from "@/features/review/store/reviewStore";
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

function ReviewForm({ ticket }: { ticket: Ticket }) {
  const t = useT();
  const { item, meta } = ticket;
  const addReview = useReviewStore((state) => state.addReview);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });
  const contentLength = useWatch({ control, name: "content" }).trim().length;

  const submit = handleSubmit((values) => {
    addReview(ticket.id, {
      ...values,
      createdAt: new Date().toISOString(),
      artistId: item.artistId,
      goodsTitle: item.title,
      goodsImage: item.image,
    });
    useToastStore.getState().show("탑승 후기를 남겼어요 · 작가님께도 알려드렸어요");
    router.back();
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
              <PhotoPicker max={REVIEW_PHOTO_MAX} value={field.value} onChange={field.onChange} />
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
          disabled={!isValid}
          className={`h-[52px] items-center justify-center rounded-[10px] ${isValid ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"}`}
        >
          <Text className={`font-bold text-[16px] ${isValid ? "text-white" : "text-sub"}`}>
            후기 등록하기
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

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="탑승 후기 쓰기" />
      {isPending ? (
        <View className="gap-4 px-5 pt-3">
          <Skeleton height={76} radius={12} />
          <Skeleton height={240} radius={12} />
        </View>
      ) : ticket ? (
        <ReviewForm ticket={ticket} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">뱃표를 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
