import * as DocumentPicker from "expo-document-picker";
import { Check, Plus, X } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import { portfolioUrlError } from "@/features/artistApply/lib/portfolioUrl";
import { FieldMessage } from "@/features/auth/components/AuthInput";
import TermsAgreement from "@/features/auth/components/TermsAgreement";
import type { SignupTerm } from "@/features/auth/hooks/useSignupTerms";
import type { ArtistApplyForm } from "@/features/artistApply/store/artistApplyStore";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { checkName } from "@/shared/api/generated/auth/auth";
import { uploadRuleError } from "@/shared/api/upload";
import RadioCard from "@/shared/components/ui/RadioCard";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { tr, useT } from "@/shared/i18n";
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
    return tr("활동명은 {{min}}~{{max}}자로 써 주세요", { min: NAME_MIN, max: NAME_MAX });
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
  const t = useT();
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
            placeholder={t("팬들에게 보일 이름")}
            placeholderTextColor={PLACEHOLDER}
            className="flex-1 text-[16px] text-ink"
            style={[NO_FONT_PADDING, inputStyle]}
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

// 다음 단계로 넘어가도 되는지 (포트폴리오 사이트 주소는 적었으면 형식이 맞아야 한다)
export const canLeavePortfolio = (value: PortfolioValue) =>
  hasPortfolioSource(value) && !portfolioUrlError(value.portfolioUrl);

export function StepPortfolio({
  value,
  onChange,
  showErrors = false,
}: {
  value: PortfolioValue;
  onChange: (value: PortfolioValue) => void;
  // '다음'을 눌렀을 때 입력 칸 아래 오류를 바로 보여 준다
  showErrors?: boolean;
}) {
  const t = useT();
  const remaining = FILE_MAX - value.files.length;
  const [urlTouched, setUrlTouched] = useState(false);
  const urlError = urlTouched || showErrors ? portfolioUrlError(value.portfolioUrl) : undefined;

  const pickFiles = async () => {
    if (remaining <= 0) {
      useToastStore.getState().show(t("파일은 {{n}}개까지 올릴 수 있어요", { n: FILE_MAX }));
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
        placeholder={t("instagram.com/내계정")}
        placeholderTextColor={PLACEHOLDER}
        className={`mt-2.5 h-[52px] rounded-xl border bg-card px-4 text-[16px] text-ink ${
          value.sns ? "border-navy" : "border-line"
        }`}
        style={[NO_FONT_PADDING, inputStyle]}
      />
      <Text className="mt-6 font-bold text-[14px]">포트폴리오 사이트</Text>
      <TextInput
        value={value.portfolioUrl}
        onChangeText={(portfolioUrl) => onChange({ ...value, portfolioUrl })}
        onBlur={() => setUrlTouched(true)}
        autoCapitalize="none"
        keyboardType="url"
        placeholder={t("노션·비핸스·개인 사이트 주소")}
        placeholderTextColor={PLACEHOLDER}
        className={`mt-2.5 h-[52px] rounded-xl border bg-card px-4 text-[16px] text-ink ${
          urlError ? "border-terra" : value.portfolioUrl ? "border-navy" : "border-line"
        }`}
        style={[NO_FONT_PADDING, inputStyle]}
      />
      {urlError && <FieldMessage status="error">{urlError}</FieldMessage>}
      <Text className="mt-6 font-bold text-[14px]">포트폴리오 파일</Text>
      <Text className="mt-1 text-[12px] text-sub">
        {t("JPG·PNG·PDF · 파일당 50MB 이하 · 최대 {{n}}개", { n: FILE_MAX })}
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
              accessibilityLabel={t("{{name}} 빼기", { name: file.name })}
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

// 작가 약관은 서버(GET /terms?group=ARTIST)에서 받는다 (하드코딩 금지)
export function StepTerms({
  terms,
  agreed,
  onChange,
  loading,
  failed,
  onRetry,
}: {
  terms: SignupTerm[];
  agreed: string[];
  onChange: (agreed: string[]) => void;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
}) {
  return (
    <TermsAgreement
      title="작가 약관에 동의해 주세요"
      description="필수 항목에 모두 동의하면 신청할 수 있어요"
      terms={terms}
      agreed={agreed}
      onChange={onChange}
      loading={loading}
      failed={failed}
      onRetry={onRetry}
    />
  );
}
