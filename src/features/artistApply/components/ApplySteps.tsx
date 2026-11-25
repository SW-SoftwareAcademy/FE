import * as DocumentPicker from "expo-document-picker";
import { Check, Plus, X } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import Checkbox from "@/shared/components/ui/Checkbox";
import type { ArtistApplyForm } from "@/features/artistApply/store/artistApplyStore";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { checkName } from "@/shared/api/generated/auth/auth";
import { uploadRuleError } from "@/shared/api/upload";
import RadioCard from "@/shared/components/ui/RadioCard";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

const PLACEHOLDER = "#A29A83";
const POSITIVE = "#4F7A5A";
const FILE_MAX = 3;
const NAME_MIN = 2;
const NAME_MAX = 10;
// 한글·영문·숫자와 단어 사이 공백 하나
const NAME_PATTERN = /^[가-힣A-Za-z0-9]+( [가-힣A-Za-z0-9]+)*$/;

export const artistNameError = (name: string) => {
  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    return `활동명은 ${NAME_MIN}~${NAME_MAX}자로 써 주세요`;
  }
  if (!NAME_PATTERN.test(name)) return "한글·영문·숫자와 단어 사이 공백 하나만 쓸 수 있어요";
  return undefined;
};

const inputStyle = { fontFamily: fonts.regular };

const formatSize = (bytes?: number) =>
  bytes ? `${Math.max(1, Math.round(bytes / 1024 / 1024))}MB` : "";

export function StepType({
  value,
  onChange,
}: {
  value: "fan" | "artist";
  onChange: (value: "fan" | "artist") => void;
}) {
  return (
    <View>
      <Text className="font-bold text-[20px]">작가로 활동할까요?</Text>
      <Text className="mt-1.5 text-[13px] text-sub">
        지금은 팬 계정이에요 · 탑승한 뱃표는 그대로 남아요
      </Text>
      <View className="mt-4 gap-6">
        <RadioCard
          title="팬"
          description="지금 계정 유형이에요"
          selected={value === "fan"}
          onPress={() => onChange("fan")}
        />
        <RadioCard
          title="작가"
          description="굿즈 공동제작을 열고 팬과 함께 만들어요"
          selected={value === "artist"}
          onPress={() => onChange("artist")}
        />
      </View>
    </View>
  );
}

export function StepBasic({
  name,
  checkedName,
  onChangeName,
  onChecked,
}: {
  name: string;
  checkedName?: string;
  onChangeName: (name: string) => void;
  onChecked: (name: string) => void;
}) {
  const email = useMyProfileQuery().data?.email ?? "";
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string>();
  const trimmed = name.trim();
  const available = checkedName !== undefined && checkedName === trimmed;

  // 서버 중복 확인(GET /auth/check-name?memberType=ARTIST) 전에 형식부터 본다
  const check = async () => {
    const formatError = artistNameError(trimmed);
    if (formatError) {
      setError(formatError);
      return;
    }
    setChecking(true);
    try {
      const { available: free } = await checkName({ memberType: "ARTIST", name: trimmed });
      if (!free) {
        setError("이미 쓰고 있는 활동명이에요");
        return;
      }
      setError(undefined);
      onChecked(trimmed);
    } catch (checkError) {
      setError(getApiErrorMessage(checkError, "중복 확인을 하지 못했어요. 다시 눌러 주세요"));
    } finally {
      setChecking(false);
    }
  };

  return (
    <View>
      <Text className="font-bold text-[20px]">기본 정보를 입력해 주세요</Text>
      <Text className="mt-5 text-[13px]">활동명</Text>
      <View className="mt-2 flex-row gap-2">
        <View
          className={`h-[52px] flex-1 flex-row items-center rounded-xl border bg-card px-4 ${
            available ? "border-[#4F7A5A]" : error ? "border-terra" : "border-line"
          }`}
        >
          <TextInput
            value={name}
            onChangeText={(text) => {
              setError(undefined);
              onChangeName(text.slice(0, NAME_MAX));
            }}
            placeholder="팬들에게 보일 이름"
            placeholderTextColor={PLACEHOLDER}
            className="flex-1 text-[16px] text-ink"
            style={inputStyle}
          />
          {available && <Check size={18} color={POSITIVE} />}
        </View>
        <Pressable
          onPress={check}
          disabled={available || checking}
          className={`h-[52px] w-[88px] items-center justify-center rounded-xl ${
            available ? "bg-[#F3F3F3]" : "border border-navy bg-card"
          }`}
        >
          {checking ? (
            <ActivityIndicator color={colors.navy} />
          ) : (
            <Text className={`font-bold text-[14px] ${available ? "text-sub" : "text-navy"}`}>
              {available ? "확인 완료" : "중복 확인"}
            </Text>
          )}
        </Pressable>
      </View>
      {available ? (
        <View className="mt-2 flex-row items-center gap-1">
          <Check size={14} color={POSITIVE} />
          <Text className="text-[12px]" style={{ color: POSITIVE }}>
            사용할 수 있어요
          </Text>
        </View>
      ) : (
        <Text className={`mt-2 text-[12px] ${error ? "text-terra" : "text-sub"}`}>
          {error ?? "중복 확인을 눌러 주세요"}
        </Text>
      )}
      <Text className="mt-5 text-[13px]">이메일</Text>
      <View className="mt-2 h-[52px] justify-center rounded-xl bg-[#F3F3F3] px-4">
        <Text className="text-[16px] text-sub">{email}</Text>
      </View>
      <View className="mt-2 flex-row items-center gap-1">
        <Check size={14} color={colors.ink} />
        <Text className="text-[12px]">가입한 계정 이메일로 신청해요</Text>
      </View>
    </View>
  );
}

export type PortfolioValue = Omit<ArtistApplyForm, "artistName">;

const fileError = (name: string, size?: number) => uploadRuleError("ARTIST_PORTFOLIO", name, size);

export const hasPortfolioSource = (value: PortfolioValue) =>
  value.sns.trim().length > 0 ||
  value.portfolioUrl.trim().length > 0 ||
  value.files.some((file) => !file.error);

export function StepPortfolio({
  value,
  onChange,
}: {
  value: PortfolioValue;
  onChange: (value: PortfolioValue) => void;
}) {
  const remaining = FILE_MAX - value.files.length;

  const pickFiles = async () => {
    if (remaining <= 0) {
      useToastStore.getState().show(`파일은 ${FILE_MAX}개까지 올릴 수 있어요`);
      return;
    }
    const result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      multiple: true,
      // 업로드할 때 파일을 읽을 수 있도록 앱 캐시로 복사해 둔다
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;

    const files = result.assets.map((asset) => ({
      uri: asset.uri,
      name: asset.name,
      size: asset.size,
      mimeType: asset.mimeType,
      error: fileError(asset.name, asset.size),
    }));
    onChange({ ...value, files: [...value.files, ...files].slice(0, FILE_MAX) });
  };

  return (
    <View>
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-[20px]">작품을 볼 수 있는 곳</Text>
        <Text className="font-bold text-[12px] text-navy">1개 이상 입력</Text>
      </View>
      <Text className="mt-1.5 text-[13px] leading-[19px] text-sub">
        SNS, 포트폴리오 사이트, 파일 중 하나 이상 알려 주세요. 작가 승인 심사에 쓰여요
      </Text>
      <Text className="mt-6 font-bold text-[14px]">대표 SNS</Text>
      <TextInput
        value={value.sns}
        onChangeText={(sns) => onChange({ ...value, sns })}
        autoCapitalize="none"
        keyboardType="url"
        placeholder="instagram.com/내계정"
        placeholderTextColor={PLACEHOLDER}
        className={`mt-2.5 h-[52px] rounded-xl border bg-card px-4 text-[16px] text-ink ${
          value.sns ? "border-navy" : "border-line"
        }`}
        style={inputStyle}
      />
      <Text className="mt-6 font-bold text-[14px]">포트폴리오 사이트</Text>
      <TextInput
        value={value.portfolioUrl}
        onChangeText={(portfolioUrl) => onChange({ ...value, portfolioUrl })}
        autoCapitalize="none"
        keyboardType="url"
        placeholder="노션·비핸스·개인 사이트 주소"
        placeholderTextColor={PLACEHOLDER}
        className={`mt-2.5 h-[52px] rounded-xl border bg-card px-4 text-[16px] text-ink ${
          value.portfolioUrl ? "border-navy" : "border-line"
        }`}
        style={inputStyle}
      />
      <Text className="mt-6 font-bold text-[14px]">포트폴리오 파일</Text>
      <Text className="mt-1 text-[12px] text-sub">
        JPG·PNG·PDF · 파일당 50MB 이하 · 최대 {FILE_MAX}개
      </Text>
      <View className="mt-2.5 gap-2.5">
        {value.files.map((file) => (
          <View
            key={file.uri}
            className={`flex-row items-center rounded-xl px-3.5 py-3 ${
              file.error ? "bg-[#FBEAE6]" : "bg-tint"
            }`}
          >
            <View className="flex-1">
              <Text className="font-medium text-[14px]" numberOfLines={1}>
                {file.name}
              </Text>
              {file.error ? (
                <Text className="mt-0.5 text-[12px] text-terra">{file.error}</Text>
              ) : (
                file.size !== undefined && (
                  <Text className="mt-0.5 text-[12px] text-sub">{formatSize(file.size)}</Text>
                )
              )}
            </View>
            <Pressable
              onPress={() =>
                onChange({ ...value, files: value.files.filter((item) => item.uri !== file.uri) })
              }
              hitSlop={8}
              accessibilityLabel={`${file.name} 빼기`}
            >
              <X size={18} color={colors.sub} />
            </Pressable>
          </View>
        ))}
        {remaining > 0 && (
          <Pressable
            onPress={pickFiles}
            className="h-12 flex-row items-center justify-center gap-1 rounded-xl bg-tint"
          >
            <Plus size={16} color={colors.navy} />
            <Text className="font-medium text-[14px] text-navy">파일 올리기</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const TERMS = [
  { key: "terms", label: "[필수] 작가 이용약관", viewable: true },
  { key: "settlement", label: "[필수] 정산·수수료 정책", viewable: true },
  { key: "original", label: "[필수] 직접 창작한 작품만 올려요", viewable: false },
  {
    key: "noAi",
    label: "[필수] AI 생성물·남의 캐릭터로 만들지 않아요",
    viewable: false,
    note: "지키지 않은 굿즈는 신고를 거쳐 내려갈 수 있어요",
  },
] as const;

export const TERM_COUNT = TERMS.length;

export function StepTerms({
  agreed,
  onChange,
}: {
  agreed: string[];
  onChange: (agreed: string[]) => void;
}) {
  const allAgreed = agreed.length === TERMS.length;
  const toggle = (key: string) =>
    onChange(agreed.includes(key) ? agreed.filter((item) => item !== key) : [...agreed, key]);

  return (
    <View>
      <Text className="font-bold text-[20px]">작가 약관에 동의해 주세요</Text>
      <Text className="mt-1.5 text-[13px] text-sub">
        필수 항목에 모두 동의하면 신청할 수 있어요
      </Text>
      <View className="mt-5 rounded-2xl border border-line bg-card px-4 py-4">
        <Checkbox
          checked={allAgreed}
          onPress={() => onChange(allAgreed ? [] : TERMS.map(({ key }) => key))}
        >
          <Text className="font-bold text-[16px]">전체 동의</Text>
        </Checkbox>
      </View>
      <View className="mt-4 gap-5 px-4">
        {TERMS.map((term) => (
          <View key={term.key} className="flex-row items-start">
            <Checkbox
              checked={agreed.includes(term.key)}
              onPress={() => toggle(term.key)}
              className="flex-1"
            >
              <Text className="text-[14px]">{term.label}</Text>
              {"note" in term && <Text className="mt-0.5 text-[12px] text-sub">{term.note}</Text>}
            </Checkbox>
            {term.viewable && (
              <Pressable
                onPress={() => useToastStore.getState().show("약관 전문은 준비 중이에요")}
                hitSlop={8}
              >
                <Text className="text-[13px] text-sub underline">보기</Text>
              </Pressable>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
