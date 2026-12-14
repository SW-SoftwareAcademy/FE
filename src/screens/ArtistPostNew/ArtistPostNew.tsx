import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { ChevronRight, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useManagedShip from "@/features/shipManage/hooks/useManagedShip";
import useStudioShipsQuery from "@/features/studio/hooks/useStudioShipsQuery";
import { STUDIO_STATUS_LABEL } from "@/features/studio/constants";
import { EMPTY_STUDIO_FILTER } from "@/features/studio/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { createPost } from "@/shared/api/generated/artist-post/artist-post";
import { invalidateApi } from "@/shared/api/queryClient";
import { uploadImages } from "@/shared/api/upload";
import BackHeader from "@/shared/components/layout/BackHeader";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import PhotoPicker from "@/shared/components/ui/PhotoPicker";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import Toggle from "@/shared/components/ui/Toggle";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

// 사진은 10장까지 (서버 검증과 같음)
const MAX_PHOTOS = 10;
// 본문은 2000자까지 (서버 검증과 같음)
const POST_CONTENT_MAX = 2000;

interface PostInput {
  photos: string[];
  content: string;
  shipId?: string;
  notify: boolean;
}

// 사진 업로드 → 게시물 올리기 (공동제작을 고르고 알림을 켜면 탑승자에게 소식이 간다)
const submitPost = async ({ photos, content, shipId, notify }: PostInput) => {
  const imageFileIds = await uploadImages(photos, "POST_IMAGE");
  return createPost({
    imageFileIds,
    content,
    linkType: shipId ? "PROJECT" : undefined,
    linkedProjectId: shipId ? Number(shipId) : undefined,
    notifyParticipants: Boolean(shipId && notify),
  });
};

export default function ArtistPostNew() {
  const t = useT();
  const params = useLocalSearchParams<{ shipId?: string }>();
  const { ships: studioShips } = useStudioShipsQuery("", EMPTY_STUDIO_FILTER);
  const showToast = useToastStore((state) => state.show);

  const [photos, setPhotos] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [shipId, setShipId] = useState<string | undefined>(params.shipId);
  const [notify, setNotify] = useState(Boolean(params.shipId));
  const [shipSheet, setShipSheet] = useState(false);
  const { data: linked } = useManagedShip(shipId);

  // 수요조사는 게시물에 연결할 수 없어 공동제작만 고른다
  const shipOptions = useMemo(() => studioShips.filter((ship) => !ship.surveyId), [studioShips]);
  const passengerCount = linked?.totalPeople ?? 0;
  const post = useMutation({
    mutationKey: ["createPost"],
    mutationFn: submitPost,
    onSuccess: () => invalidateApi("/api/v1/artists", "/api/v1/posts"),
  });

  const submit = async () => {
    if (post.isPending) return;
    try {
      const created = await post.mutateAsync({ photos, content: content.trim(), shipId, notify });
      showToast(
        shipId && notify
          ? t("게시물을 올렸어요 · 탑승자 {{n}}명에게 소식이 갔어요", {
              n: created.notifiedCount ?? passengerCount,
            })
          : "게시물을 올렸어요",
      );
      router.dismissTo("/artist/account");
    } catch (error) {
      showToast(getApiErrorMessage(error, "게시물을 올리지 못했어요"));
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="새 게시물" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <View className="mt-2">
          <PhotoPicker max={MAX_PHOTOS} value={photos} onChange={setPhotos} />
        </View>
        <View className="mt-4 min-h-[96px] rounded-xl border border-line bg-card px-4 py-3">
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder={t("팬에게 전할 이야기를 적어 주세요")}
            placeholderTextColor={colors.sub}
            multiline
            maxLength={POST_CONTENT_MAX}
            accessibilityLabel={t("게시물 내용")}
            className="text-[14px] leading-[21px] text-ink"
            style={[
              NO_FONT_PADDING,
              { fontFamily: fonts.regular, textAlignVertical: "top", minHeight: 72 },
            ]}
          />
        </View>

        <Text className="mt-6 font-bold text-[15px]">공동제작 연결</Text>
        {linked ? (
          <View className="mt-2.5 flex-row items-center gap-3 rounded-xl bg-tint px-3.5 py-3">
            <Image source={linked.image} style={{ width: 40, height: 40, borderRadius: 8 }} />
            <View className="flex-1">
              <Text className="font-bold text-[14px]" numberOfLines={1}>
                {linked.title}
              </Text>
              <Text className="mt-0.5 text-[12px] text-sub">
                {t("{{status}} · 탑승자 {{n}}명", {
                  status: t(STUDIO_STATUS_LABEL[linked.status]),
                  n: passengerCount,
                })}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setShipId(undefined);
                setNotify(false);
              }}
              hitSlop={8}
              accessibilityLabel={t("공동제작 연결 빼기")}
            >
              <X size={18} color={colors.sub} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => setShipSheet(true)}
            className="mt-2.5 h-12 flex-row items-center justify-between rounded-xl border border-line bg-card px-4"
            accessibilityRole="button"
            accessibilityLabel={t("공동제작 고르기")}
          >
            <Text className="text-[14px] text-sub">
              선택 · 공동제작을 고르면 탑승자에게 알릴 수 있어요
            </Text>
            <ChevronRight size={18} color={colors.sub} />
          </Pressable>
        )}

        {linked && (
          <View className="mt-6 flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="font-bold text-[15px]">탑승자에게 소식으로 알리기</Text>
              <Text className="mt-0.5 text-[12px] text-sub">
                {t("{{n}}명에게 알림이 가고 제작 상세 소식에 올라가요", { n: passengerCount })}
              </Text>
            </View>
            <Toggle
              value={notify}
              onChange={setNotify}
              accessibilityLabel={t("탑승자에게 소식으로 알리기")}
            />
          </View>
        )}
      </ScrollView>
      <View className="px-5 pb-3 pt-2">
        <Button
          label={post.isPending ? "올리는 중…" : "올리기"}
          disabled={photos.length === 0 || !content.trim() || post.isPending}
          onPress={submit}
        />
      </View>

      <BottomSheet visible={shipSheet} onClose={() => setShipSheet(false)}>
        <Text className="font-bold text-[18px]">어떤 공동제작 소식인가요</Text>
        <ScrollView style={{ maxHeight: 420 }} className="mt-3">
          {shipOptions.map((option) => {
            const { status } = option;
            return (
              <Pressable
                key={option.id}
                onPress={() => {
                  setShipId(option.id);
                  setNotify(true);
                  setShipSheet(false);
                }}
                className="flex-row items-center gap-3 py-2.5"
                accessibilityRole="button"
                accessibilityLabel={t(option.title)}
              >
                <Image source={option.image} style={{ width: 40, height: 40, borderRadius: 8 }} />
                <Text className="flex-1 font-medium text-[14px]" numberOfLines={1}>
                  {option.title}
                </Text>
                <Text className="text-[12px] text-sub">
                  {status ? STUDIO_STATUS_LABEL[status] : "모집 중"}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>
    </SafeAreaView>
  );
}
