import { zodResolver } from "@hookform/resolvers/zod";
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
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import type { GoodsType } from "@/features/artist/types";
import useArtistDetailQuery from "@/features/artistProfile/hooks/useArtistDetailQuery";
import ArtworkPicker from "@/features/proposal/components/ArtworkPicker";
import {
  CUSTOM_ARTWORK_ID,
  MESSAGE_MAX_LENGTH,
  PRICE_RANGE_LABEL,
  REFERENCE_TEXT_MAX_LENGTH,
} from "@/features/proposal/constants";
import useProposalArtworksQuery from "@/features/proposal/hooks/useProposalArtworksQuery";
import useSendProposalMutation from "@/features/proposal/hooks/useSendProposalMutation";
import { proposalSchema, type ProposalFormValues } from "@/features/proposal/schema";
import type { PriceRange } from "@/features/proposal/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Chip from "@/shared/components/ui/Chip";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

function SectionTitle({ title, optional = false }: { title: string; optional?: boolean }) {
  return (
    <View className="mb-3 flex-row items-center gap-1.5">
      <Text className="font-bold text-[15px]">{title}</Text>
      {optional && <Text className="text-[13px] text-sub">(선택)</Text>}
    </View>
  );
}

export default function GoodsProposal() {
  const { artistId = "" } = useLocalSearchParams<{ artistId: string }>();
  const { data: profile } = useArtistDetailQuery(artistId);
  const { data: artworks } = useProposalArtworksQuery(artistId);
  const t = useT();
  const sendProposal = useSendProposalMutation();
  const showToast = useToastStore((state) => state.show);

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalSchema),
    mode: "onChange",
    defaultValues: { message: "" },
  });

  const onSubmit = handleSubmit((values) =>
    sendProposal.mutate(
      { artistId, ...values },
      {
        onSuccess: () => {
          if (router.canGoBack()) router.back();
          else router.replace({ pathname: "/artists/[artistId]", params: { artistId } });
          showToast("제안이 작가님께 도착했어요. 결과는 알림으로 알려드려요");
        },
        onError: (error) =>
          showToast(
            getApiErrorMessage(error, "제안을 보내지 못했어요. 잠시 후 다시 시도해 주세요"),
          ),
      },
    ),
  );

  const canSubmit = isValid && !sendProposal.isPending;
  const artworkId = useWatch({ control, name: "artworkId" });
  const selectedArtwork = artworks.find((artwork) => artwork.id === artworkId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="굿즈 제안하기" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="px-5 pb-8 pt-3"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text className="mb-6 font-bold text-[22px]">
            {profile
              ? t("{{name}} 작가님께 굿즈 제안하기", { name: profile.artist.name })
              : t("작가님께 굿즈 제안하기")}
          </Text>

          <SectionTitle title="굿즈 종류" />
          <Controller
            control={control}
            name="goodsType"
            render={({ field: { value, onChange } }) => (
              <View className="flex-row flex-wrap gap-2">
                {(Object.keys(GOODS_TYPE_LABEL) as GoodsType[]).map((type) => (
                  <Chip
                    key={type}
                    label={GOODS_TYPE_LABEL[type]}
                    selected={value === type}
                    onPress={() => onChange(type)}
                  />
                ))}
              </View>
            )}
          />

          <View className="mt-6">
            <SectionTitle title="어떤 작품으로 만들었으면 하나요?" optional />
            <Controller
              control={control}
              name="artworkId"
              render={({ field: { value, onChange } }) => (
                <ArtworkPicker artworks={artworks} value={value} onChange={onChange} />
              )}
            />
            {/* 고른 게시물의 실제 내용 요약 */}
            {selectedArtwork?.label ? (
              <Text className="mt-2 text-[12px] text-sub" numberOfLines={1}>
                {selectedArtwork.label}
              </Text>
            ) : null}
            {/* 직접 입력: 작품 설명은 referenceText 로 보낸다 */}
            {artworkId === CUSTOM_ARTWORK_ID && (
              <Controller
                control={control}
                name="referenceText"
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    value={value ?? ""}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    maxLength={REFERENCE_TEXT_MAX_LENGTH}
                    placeholder={t("어떤 작품인지 적어 주세요")}
                    placeholderTextColor={colors.sub}
                    className="mt-3 min-h-[50px] rounded-xl border border-line bg-card px-[15px] py-3.5 text-[15px] text-ink"
                    style={[NO_FONT_PADDING, { fontFamily: fonts.regular }]}
                  />
                )}
              />
            )}
          </View>

          <View className="mt-6">
            <SectionTitle title="하고 싶은 말" />
            <Controller
              control={control}
              name="message"
              render={({ field: { value, onChange, onBlur } }) => (
                <>
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    maxLength={MESSAGE_MAX_LENGTH}
                    placeholder={t("어떤 굿즈를 원하는지 자유롭게 적어 주세요")}
                    placeholderTextColor={colors.sub}
                    className="min-h-[50px] rounded-xl border border-line bg-card px-[15px] py-3.5 text-[15px] text-ink"
                    style={[
                      NO_FONT_PADDING,
                      { fontFamily: fonts.regular, textAlignVertical: "top" },
                    ]}
                  />
                  <Text className="mt-1 text-right text-[12px] text-sub">
                    {value.length}/{MESSAGE_MAX_LENGTH}
                  </Text>
                </>
              )}
            />
          </View>

          <View className="mt-4">
            <SectionTitle title="희망 가격대" optional />
            <Controller
              control={control}
              name="priceRange"
              render={({ field: { value, onChange } }) => (
                <View className="flex-row flex-wrap gap-2">
                  {(Object.keys(PRICE_RANGE_LABEL) as PriceRange[]).map((range) => (
                    <Chip
                      key={range}
                      label={PRICE_RANGE_LABEL[range]}
                      selected={value === range}
                      onPress={() => onChange(value === range ? undefined : range)}
                    />
                  ))}
                </View>
              )}
            />
          </View>
        </ScrollView>
        <View className="border-t border-line px-5 pb-3 pt-[30px]">
          <Pressable
            onPress={() => onSubmit()}
            disabled={!canSubmit}
            className={`h-[52px] items-center justify-center rounded-[10px] ${canSubmit ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"}`}
          >
            <Text className={`font-bold text-[15px] ${canSubmit ? "text-white" : "text-ink"}`}>
              제안 보내기
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
