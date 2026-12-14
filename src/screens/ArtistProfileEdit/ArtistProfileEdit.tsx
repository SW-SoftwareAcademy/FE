import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GENRE_LABEL } from "@/features/artist/constants";
import type { ArtistGenre } from "@/features/artist/types";
import useOwnerProfile, {
  useSaveOwnerProfile,
} from "@/features/artistAccount/hooks/useOwnerProfile";
import type { OwnerProfile } from "@/features/artistAccount/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import { FormInput, FormSection } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import useLeaveGuard from "@/shared/hooks/useLeaveGuard";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const MAX_CHARACTERS = 5;
const MAX_GENRES = 2;
const NAME_MIN = 2;
const NAME_MAX = 10;
const ROMANIZED_MAX = 50;

const pickImage = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    useToastStore.getState().show("사진 보관함 접근을 허용해 주세요");
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.8,
  });
  return result.canceled ? null : result.assets[0].uri;
};

function EditForm({ owner, version }: { owner: OwnerProfile; version: number }) {
  const t = useT();
  const saveProfile = useSaveOwnerProfile();
  const showToast = useToastStore((state) => state.show);
  const [draft, setDraft] = useState<OwnerProfile>(owner);
  const [newCharacter, setNewCharacter] = useState({ title: "", description: "" });
  const [adding, setAdding] = useState(false);

  const update = (patch: Partial<OwnerProfile>) => setDraft((prev) => ({ ...prev, ...patch }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(owner);
  // 화면 뒤로 버튼 · 기기 뒤로 가기 · 스와이프 모두 저장 안 된 변경이면 확인
  const { leaveOpen, onBack, cancelLeave, confirmLeave, leave } = useLeaveGuard(dirty);
  // 활동명 2~10자, 발음 표기 50자까지 (서버 검증과 같음)
  const nameLength = draft.name.trim().length;
  const nameError =
    nameLength === 0
      ? "활동명을 입력해 주세요"
      : nameLength < NAME_MIN || nameLength > NAME_MAX
        ? t("활동명은 {{min}}~{{max}}자로 입력해 주세요", { min: NAME_MIN, max: NAME_MAX })
        : undefined;
  const romanizedError =
    draft.romanizedName.length > ROMANIZED_MAX
      ? t("발음 표기는 {{n}}자까지 입력할 수 있어요", { n: ROMANIZED_MAX })
      : undefined;
  const valid = !nameError && !romanizedError && draft.introduction.trim().length > 0;

  const toggleGenre = (genre: ArtistGenre) => {
    if (draft.genres.includes(genre)) {
      update({ genres: draft.genres.filter((item) => item !== genre) });
    } else if (draft.genres.length < MAX_GENRES) {
      update({ genres: [...draft.genres, genre] });
    } else {
      showToast(t("대표 장르는 {{n}}개까지 고를 수 있어요", { n: MAX_GENRES }));
    }
  };

  return (
    <>
      <BackHeader title="프로필 편집" onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View>
          <Image source={draft.cover} style={{ width: "100%", height: 132 }} contentFit="cover" />
          <Pressable
            onPress={async () => {
              const uri = await pickImage();
              if (uri) update({ cover: uri });
            }}
            className="absolute bottom-3 right-4 flex-row items-center gap-1 rounded-full bg-card px-3 py-1.5"
            accessibilityRole="button"
          >
            <Camera size={14} color={colors.ink} />
            <Text className="font-medium text-[12px]">커버 변경</Text>
          </Pressable>
          <Pressable
            onPress={async () => {
              const uri = await pickImage();
              if (uri) update({ avatar: uri });
            }}
            className="-mt-10 ml-5 h-[84px] w-[84px]"
            accessibilityRole="button"
            accessibilityLabel={t("프로필 사진 변경")}
          >
            <View className="h-[84px] w-[84px] overflow-hidden rounded-full border-4 border-[#F7F3EA]">
              <Image
                source={draft.avatar}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            </View>
            <View className="absolute bottom-0 right-0 h-6 w-6 items-center justify-center rounded-full border border-line bg-card">
              <Camera size={13} color={colors.ink} />
            </View>
          </Pressable>
        </View>

        <View className="px-5">
          <FormSection title="활동명" error={nameError}>
            <FormInput
              value={draft.name}
              onChangeText={(name) => update({ name })}
              accessibilityLabel={t("활동명")}
            />
          </FormSection>
          <FormSection
            title="발음 표기"
            required={false}
            note="선택 · 해외 팬이 읽을 수 있게"
            error={romanizedError}
          >
            <FormInput
              value={draft.romanizedName}
              onChangeText={(romanizedName) => update({ romanizedName })}
              placeholder="예: ha-rin"
              accessibilityLabel={t("발음 표기")}
            />
          </FormSection>
          <FormSection title="작가 소개" note="프로필 탭 맨 위에 보여요">
            <FormInput
              value={draft.introduction}
              onChangeText={(introduction) => update({ introduction })}
              multiline
              accessibilityLabel={t("작가 소개")}
            />
          </FormSection>
          <FormSection title="작품 세계관" required={false} note="선택">
            <FormInput
              value={draft.worldview}
              onChangeText={(worldview) => update({ worldview })}
              multiline
              accessibilityLabel={t("작품 세계관")}
            />
          </FormSection>
          <FormSection
            title="캐릭터"
            required={false}
            note={t("선택 · 최대 {{n}}개", { n: MAX_CHARACTERS })}
          >
            <View className="gap-2">
              {draft.characters.map((character, index) => (
                <View
                  key={`${character.title}-${index}`}
                  className="flex-row rounded-xl bg-tint px-4 py-3"
                >
                  <View className="flex-1">
                    <Text className="font-bold text-[14px]">{character.title}</Text>
                    <Text className="mt-0.5 text-[12px] text-sub">{character.description}</Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      update({ characters: draft.characters.filter((_, i) => i !== index) })
                    }
                    hitSlop={8}
                    accessibilityLabel={t("{{name}} 빼기", { name: character.title })}
                  >
                    <X size={16} color={colors.sub} />
                  </Pressable>
                </View>
              ))}
              {adding ? (
                <View className="gap-2 rounded-xl border border-line px-3 py-3">
                  <FormInput
                    value={newCharacter.title}
                    onChangeText={(title) => setNewCharacter((prev) => ({ ...prev, title }))}
                    placeholder="캐릭터 이름"
                    accessibilityLabel={t("캐릭터 이름")}
                  />
                  <FormInput
                    value={newCharacter.description}
                    onChangeText={(description) =>
                      setNewCharacter((prev) => ({ ...prev, description }))
                    }
                    placeholder="한 줄 설명"
                    accessibilityLabel={t("캐릭터 설명")}
                  />
                  <Button
                    label="추가"
                    disabled={!newCharacter.title.trim()}
                    onPress={() => {
                      update({
                        characters: [
                          ...draft.characters,
                          {
                            title: newCharacter.title.trim(),
                            description: newCharacter.description.trim(),
                          },
                        ],
                      });
                      setNewCharacter({ title: "", description: "" });
                      setAdding(false);
                    }}
                  />
                </View>
              ) : (
                draft.characters.length < MAX_CHARACTERS && (
                  <Pressable
                    onPress={() => setAdding(true)}
                    className="h-12 items-center justify-center rounded-xl border border-dashed border-line"
                    accessibilityRole="button"
                  >
                    <Text className="font-medium text-[14px] text-navy">+ 캐릭터 추가</Text>
                  </Pressable>
                )
              )}
            </View>
          </FormSection>
          <FormSection
            title="대표 장르"
            required={false}
            note={t("최대 {{n}}개", { n: MAX_GENRES })}
          >
            <View className="flex-row flex-wrap gap-2">
              {(Object.keys(GENRE_LABEL) as ArtistGenre[]).map((genre) => (
                <Chip
                  key={genre}
                  label={GENRE_LABEL[genre]}
                  selected={draft.genres.includes(genre)}
                  onPress={() => toggleGenre(genre)}
                />
              ))}
            </View>
          </FormSection>
          <FormSection title="연락 채널" required={false} note="팬에게 '작가와 소통하기'로 보여요">
            <FormInput
              value={draft.channelUrl}
              onChangeText={(channelUrl) => update({ channelUrl })}
              placeholder="예: discord.gg/ha-rin"
              accessibilityLabel={t("연락 채널")}
            />
          </FormSection>
        </View>
      </ScrollView>
      <View className="px-5 pb-3 pt-2">
        <Button
          label={saveProfile.isPending ? "저장 중…" : "저장"}
          disabled={!dirty || !valid || saveProfile.isPending}
          onPress={async () => {
            if (saveProfile.isPending) return;
            try {
              const result = await saveProfile.mutateAsync({ draft, owner, version });
              showToast(
                result.pendingChangeRequest?.status === "PENDING"
                  ? "프로필을 저장했어요 · 활동명은 심사 후 바뀌어요"
                  : "프로필을 저장했어요",
              );
              leave(goBack);
            } catch (error) {
              showToast(getApiErrorMessage(error, "프로필을 저장하지 못했어요"));
            }
          }}
        />
      </View>
      <ConfirmDialog
        visible={leaveOpen}
        title="수정을 그만할까요?"
        description="바꾼 내용은 저장되지 않아요"
        cancelLabel="계속 수정하기"
        confirmLabel="나가기"
        destructive
        onCancel={cancelLeave}
        onConfirm={confirmLeave}
      />
    </>
  );
}

export default function ArtistProfileEdit() {
  const { owner, version } = useOwnerProfile();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      {owner ? <EditForm owner={owner} version={version} /> : <BackHeader title="프로필 편집" />}
    </SafeAreaView>
  );
}
