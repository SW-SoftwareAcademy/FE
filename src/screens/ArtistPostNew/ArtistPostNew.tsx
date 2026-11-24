import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, TextInput, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MOCK_ALBUM } from "@/features/artistAccount/api/artistAccountMock";
import { useArtistAccountStore } from "@/features/artistAccount/store/artistAccountStore";
import useManagedShip from "@/features/shipManage/hooks/useManagedShip";
import { MANAGED_SHIPS } from "@/features/shipManage/api/shipManageMock";
import { useShipManageStore } from "@/features/shipManage/store/shipManageStore";
import { useShipRegisterStore } from "@/features/shipRegister/store/shipRegisterStore";
import { STUDIO_SHIPS } from "@/features/studio/api/studioMock";
import { STUDIO_STATUS_LABEL } from "@/features/studio/constants";
import BackHeader from "@/shared/components/layout/BackHeader";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import Toggle from "@/shared/components/ui/Toggle";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";
import type { ImageAsset } from "@/shared/types/image";

const MAX_PHOTOS = 3;

const newPostMeta = () => ({
  id: `owner-post-${Date.now()}`,
  createdAt: new Date().toISOString(),
});

export default function ArtistPostNew() {
  const params = useLocalSearchParams<{ shipId?: string }>();
  const { width } = useWindowDimensions();
  const addPost = useArtistAccountStore((state) => state.addPost);
  const registered = useShipRegisterStore((state) => state.registered);
  const shipChanges = useShipManageStore((state) => state.changes);
  const showToast = useToastStore((state) => state.show);

  const [step, setStep] = useState<"pick" | "write">("pick");
  const [selected, setSelected] = useState<number[]>([]);
  const [content, setContent] = useState("");
  const [shipId, setShipId] = useState<string | undefined>(params.shipId);
  const [notify, setNotify] = useState(Boolean(params.shipId));
  const [shipSheet, setShipSheet] = useState(false);
  const linked = useManagedShip(shipId);

  const shipOptions = useMemo(
    () => [
      ...registered.map((ship) => ({ id: ship.id, title: ship.title, image: ship.image })),
      ...STUDIO_SHIPS.filter((ship) => MANAGED_SHIPS[ship.id]),
    ],
    [registered],
  );
  const passengerCount = linked?.ship.passengers.length ?? 0;
  const cell = width / 3;
  const photos: ImageAsset[] = selected.map((index) => MOCK_ALBUM[index]);

  const togglePhoto = (index: number) =>
    setSelected((prev) =>
      prev.includes(index)
        ? prev.filter((item) => item !== index)
        : prev.length >= MAX_PHOTOS
          ? prev
          : [...prev, index],
    );

  const submit = () => {
    addPost({
      ...newPostMeta(),
      images: photos,
      content: content.trim(),
      likeCount: 0,
      commentCount: 0,
      shipId,
      notified: Boolean(shipId && notify),
    });
    showToast(
      shipId && notify
        ? `게시물을 올렸어요 · 탑승자 ${passengerCount}명에게 소식이 갔어요`
        : "게시물을 올렸어요",
    );
    router.dismissTo("/artist/account");
  };

  if (step === "pick") {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="새 게시물" />
        <ScrollView>
          <View className="flex-row flex-wrap">
            {MOCK_ALBUM.map((photo, index) => {
              const order = selected.indexOf(index);
              return (
                <Pressable
                  key={index}
                  onPress={() => togglePhoto(index)}
                  style={{ width: cell, height: cell, padding: 1 }}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: order >= 0 }}
                  accessibilityLabel={`사진 ${index + 1}`}
                >
                  <Image
                    source={photo}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                  />
                  <View
                    className={`absolute right-2 top-2 h-6 w-6 items-center justify-center rounded-full border-2 border-white ${order >= 0 ? "bg-navy" : "bg-[rgba(255,255,255,0.35)]"}`}
                  >
                    {order >= 0 && (
                      <Text className="font-bold text-[12px] text-white">{order + 1}</Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        <View className="px-5 pb-3 pt-2">
          <Button
            label={selected.length > 0 ? `다음 · ${selected.length}장` : "사진을 골라 주세요"}
            disabled={selected.length === 0}
            onPress={() => setStep("write")}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="새 게시물" onBack={() => setStep("pick")} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <View className="mt-2 flex-row gap-2">
          {photos.map((photo, index) => (
            <Image
              key={index}
              source={photo}
              style={{ width: 72, height: 72, borderRadius: 10 }}
              contentFit="cover"
            />
          ))}
        </View>
        <View className="mt-4 min-h-[96px] rounded-xl border border-line bg-card px-4 py-3">
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="팬에게 전할 이야기를 적어 주세요"
            placeholderTextColor={colors.sub}
            multiline
            accessibilityLabel="게시물 내용"
            className="text-[14px] leading-[21px] text-ink"
            style={{ fontFamily: fonts.regular, textAlignVertical: "top", minHeight: 72 }}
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
                {STUDIO_STATUS_LABEL[linked.ship.status]} · 탑승자 {passengerCount}명
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setShipId(undefined);
                setNotify(false);
              }}
              hitSlop={8}
              accessibilityLabel="공동제작 연결 빼기"
            >
              <X size={18} color={colors.sub} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => setShipSheet(true)}
            className="mt-2.5 h-12 flex-row items-center justify-between rounded-xl border border-line bg-card px-4"
            accessibilityRole="button"
            accessibilityLabel="공동제작 고르기"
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
                {passengerCount}명에게 알림이 가고 제작 상세 소식에 올라가요
              </Text>
            </View>
            <Toggle
              value={notify}
              onChange={setNotify}
              accessibilityLabel="탑승자에게 소식으로 알리기"
            />
          </View>
        )}
      </ScrollView>
      <View className="px-5 pb-3 pt-2">
        <Button label="올리기" disabled={!content.trim()} onPress={submit} />
      </View>

      <BottomSheet visible={shipSheet} onClose={() => setShipSheet(false)}>
        <Text className="font-bold text-[18px]">어떤 공동제작 소식인가요</Text>
        <ScrollView style={{ maxHeight: 420 }} className="mt-3">
          {shipOptions.map((option) => {
            const status = shipChanges[option.id]?.status ?? MANAGED_SHIPS[option.id]?.status;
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
                accessibilityLabel={option.title}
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
