import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Camera } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AgeChips from "@/features/auth/components/AgeChips";
import AuthInput from "@/features/auth/components/AuthInput";
import NicknameField from "@/features/auth/components/NicknameField";
import { normalizeName } from "@/features/auth/lib/validators";
import { MenuRow } from "@/features/mypage/components/MenuRow";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import useSaveMyProfile, { type ProfileDraft } from "@/features/mypage/hooks/useSaveMyProfile";
import type { MyProfile } from "@/features/mypage/types";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

const PHOTO_SIZE = 80;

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

function EditForm({ profile }: { profile: MyProfile }) {
  const t = useT();
  const save = useSaveMyProfile();
  const provider = useSessionStore((state) => state.user?.provider);
  const saved: ProfileDraft = {
    nickname: profile.nickname,
    age: profile.age,
    photo: profile.profileImageUrl,
  };
  const [draft, setDraft] = useState<ProfileDraft>(saved);
  // 지금 닉네임은 이미 내 것이라 확인된 것으로 본다
  const [checkedNickname, setCheckedNickname] = useState<string | undefined>(profile.nickname);

  const nickname = normalizeName(draft.nickname, false);
  const nicknameReady = nickname === checkedNickname;
  const dirty =
    nickname !== saved.nickname || draft.age !== saved.age || draft.photo !== saved.photo;
  const canSave = dirty && nicknameReady && !save.isPending;

  const submit = async () => {
    if (!canSave) return;
    try {
      await save.mutateAsync({ draft: { ...draft, nickname }, saved });
      useToastStore.getState().show("프로필을 저장했어요");
      goBack();
    } catch (error) {
      useToastStore.getState().show(getApiErrorMessage(error, "프로필을 저장하지 못했어요"));
    }
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={async () => {
            const uri = await pickImage();
            if (uri) setDraft((prev) => ({ ...prev, photo: uri }));
          }}
          className="mt-[15px] self-center"
          style={{ width: PHOTO_SIZE, height: PHOTO_SIZE }}
          accessibilityRole="button"
          accessibilityLabel={t("프로필 사진 바꾸기")}
        >
          {draft.photo ? (
            <Image
              source={draft.photo}
              style={{ width: PHOTO_SIZE, height: PHOTO_SIZE, borderRadius: PHOTO_SIZE / 2 }}
              contentFit="cover"
            />
          ) : (
            <View className="h-full w-full rounded-full bg-line" />
          )}
          <View className="absolute -bottom-1 -right-1 h-7 w-7 items-center justify-center rounded-full border-2 border-[#F7F3EA] bg-navy">
            <Camera size={16} color="#FFFFFF" />
          </View>
        </Pressable>

        <View className="mt-6 gap-6">
          <NicknameField
            value={draft.nickname}
            checked={checkedNickname}
            onChange={(value) => setDraft((prev) => ({ ...prev, nickname: value }))}
            onChecked={setCheckedNickname}
          />
          <AuthInput
            label="이메일"
            value={profile.email}
            editable={false}
            message="로그인 이메일은 바꿀 수 없어요"
          />
          <AgeChips
            value={draft.age}
            onChange={(age) => setDraft((prev) => ({ ...prev, age }))}
            hint={false}
          />
        </View>

        {/* Google 계정은 비밀번호가 없어 변경 메뉴를 숨긴다 */}
        {provider !== "google" && (
          <View className="mt-8">
            <Text className="font-medium text-[13px]">비밀번호</Text>
            <View className="-mx-5">
              <MenuRow
                label="비밀번호 변경"
                onPress={() =>
                  router.push({ pathname: "/auth/password", params: { email: profile.email } })
                }
              />
            </View>
          </View>
        )}
      </ScrollView>
      <View className="border-t border-line px-5 pb-3 pt-[11px]">
        <Button label={save.isPending ? "저장 중…" : "저장"} disabled={!canSave} onPress={submit} />
      </View>
    </>
  );
}

export default function ProfileEdit() {
  const { data: profile, isError, error, refetch } = useMyProfileQuery();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="프로필 편집" />
      {isError ? (
        <QueryErrorView error={error} onRetry={() => refetch()} />
      ) : profile ? (
        <EditForm profile={profile} />
      ) : null}
    </SafeAreaView>
  );
}
