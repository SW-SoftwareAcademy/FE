import * as ImagePicker from "expo-image-picker";
import { Check, Plus, X } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import ApplyCheckbox from "@/features/artistApply/components/ApplyCheckbox";
import {
  type ArtistApplyForm,
  TAKEN_ARTIST_NAMES,
} from "@/features/artistApply/store/artistApplyStore";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

const PLACEHOLDER = "#A29A83";
const POSITIVE = "#4F7A5A";
const FILE_MAX = 3;
const FILE_MAX_BYTES = 50 * 1024 * 1024;
const CHECK_DELAY = 500;

export const MOCK_EMAIL = "naru@gmail.com";

const inputStyle = { fontFamily: fonts.regular };

const formatSize = (bytes?: number) =>
  bytes ? `${Math.max(1, Math.round(bytes / 1024 / 1024))}MB` : "";

function TypeOption({
  title,
  description,
  selected,
  onPress,
}: {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center rounded-2xl px-5 py-5 ${
        selected ? "border-2 border-navy bg-[#CBCDE0]" : "border border-line bg-card"
      }`}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View className="flex-1">
        <Text className={`font-bold text-[17px] ${selected ? "text-navy" : ""}`}>{title}</Text>
        <Text className="mt-1 text-[12px]">{description}</Text>
      </View>
      <View
        className={`h-5 w-5 items-center justify-center rounded-full ${
          selected ? "bg-navy" : "border border-sub"
        }`}
      >
        {selected && <View className="h-2 w-2 rounded-full bg-white" />}
      </View>
    </Pressable>
  );
}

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
        <TypeOption
          title="팬"
          description="지금 계정 유형이에요"
          selected={value === "fan"}
          onPress={() => onChange("fan")}
        />
        <TypeOption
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
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string>();
  const trimmed = name.trim();
  const available = checkedName !== undefined && checkedName === trimmed;

  const check = () => {
    if (trimmed.length < 2) {
      setError("활동명은 2자 이상이에요");
      return;
    }
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (TAKEN_ARTIST_NAMES.includes(trimmed)) {
        setError("이미 쓰고 있는 활동명이에요");
        return;
      }
      setError(undefined);
      onChecked(trimmed);
    }, CHECK_DELAY);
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
              onChangeName(text.slice(0, 20));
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
        <Text className="text-[16px] text-sub">{MOCK_EMAIL}</Text>
      </View>
      <View className="mt-2 flex-row items-center gap-1">
        <Check size={14} color={colors.ink} />
        <Text className="text-[12px]">가입한 계정 이메일로 신청해요</Text>
      </View>
    </View>
  );
}

type PortfolioValue = Omit<ArtistApplyForm, "artistName">;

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
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      useToastStore.getState().show("사진 보관함 접근을 허용해 주세요");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
    });
    if (result.canceled) return;

    const tooBig = result.assets.some((asset) => (asset.fileSize ?? 0) > FILE_MAX_BYTES);
    if (tooBig) useToastStore.getState().show("50MB가 넘는 파일은 빼고 올렸어요");
    const files = result.assets
      .filter((asset) => (asset.fileSize ?? 0) <= FILE_MAX_BYTES)
      .map((asset, index) => ({
        uri: asset.uri,
        name: asset.fileName ?? `작품_${value.files.length + index + 1}.jpg`,
        size: asset.fileSize,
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
        이미지 · 파일당 50MB 이하 · 최대 {FILE_MAX}개
      </Text>
      <View className="mt-2.5 gap-2.5">
        {value.files.map((file) => (
          <View key={file.uri} className="flex-row items-center rounded-xl bg-tint px-3.5 py-3">
            <View className="flex-1">
              <Text className="font-medium text-[14px]" numberOfLines={1}>
                {file.name}
              </Text>
              {file.size !== undefined && (
                <Text className="mt-0.5 text-[12px] text-sub">{formatSize(file.size)}</Text>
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
        <ApplyCheckbox
          checked={allAgreed}
          onPress={() => onChange(allAgreed ? [] : TERMS.map(({ key }) => key))}
        >
          <Text className="font-bold text-[16px]">전체 동의</Text>
        </ApplyCheckbox>
      </View>
      <View className="mt-4 gap-5 px-4">
        {TERMS.map((term) => (
          <View key={term.key} className="flex-row items-start">
            <ApplyCheckbox
              checked={agreed.includes(term.key)}
              onPress={() => toggle(term.key)}
              className="flex-1"
            >
              <Text className="text-[14px]">{term.label}</Text>
              {"note" in term && <Text className="mt-0.5 text-[12px] text-sub">{term.note}</Text>}
            </ApplyCheckbox>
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
