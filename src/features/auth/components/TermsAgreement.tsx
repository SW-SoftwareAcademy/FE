import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { SignupTerm } from "@/features/auth/hooks/useSignupTerms";
import Checkbox from "@/shared/components/ui/Checkbox";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { colors } from "@/shared/theme/colors";

interface TermsAgreementProps {
  terms: SignupTerm[];
  agreed: string[];
  onChange: (agreed: string[]) => void;
  loading?: boolean;
  // 불러오는 중이 오래 이어지면 다시 불러오기를 함께 보여 준다
  slow?: boolean;
  failed?: boolean;
  onRetry?: () => void;
  title?: string;
  description?: string;
}

export default function TermsAgreement({
  terms,
  agreed,
  onChange,
  loading = false,
  slow = false,
  failed = false,
  onRetry,
  title = "약관에 동의해 주세요",
  description = "필수 항목에 모두 동의하면 가입할 수 있어요",
}: TermsAgreementProps) {
  const t = useT();
  const [viewing, setViewing] = useState<SignupTerm | null>(null);
  const allAgreed = terms.length > 0 && terms.every(({ key }) => agreed.includes(key));
  const toggle = (key: string) =>
    onChange(agreed.includes(key) ? agreed.filter((item) => item !== key) : [...agreed, key]);

  return (
    <View>
      <Text className="font-bold text-[20px]">{title}</Text>
      <Text className="mt-1.5 text-[13px] text-sub">{description}</Text>
      {loading && !slow && (
        <Text className="mt-5 text-[13px] text-sub">약관을 불러오고 있어요</Text>
      )}
      {loading && slow && (
        <Pressable onPress={onRetry} hitSlop={6} className="mt-5 self-start py-1">
          <Text className="text-[13px] text-terra underline">
            약관을 불러오는 데 시간이 걸리고 있어요 · 다시 불러오기
          </Text>
        </Pressable>
      )}
      {failed && (
        <Pressable onPress={onRetry} hitSlop={6} className="mt-5 self-start py-1">
          <Text className="text-[13px] text-terra underline">
            약관을 불러오지 못했어요 · 다시 불러오기
          </Text>
        </Pressable>
      )}
      <View
        className={`mt-5 rounded-2xl border bg-card px-4 py-4 ${
          allAgreed ? "border-navy" : "border-line"
        }`}
      >
        <Checkbox
          checked={allAgreed}
          onPress={() => onChange(allAgreed ? [] : terms.map(({ key }) => key))}
        >
          <Text className="font-bold text-[16px]">전체 동의</Text>
        </Checkbox>
      </View>
      <View className="mt-4 gap-5 px-4">
        {terms.map((term) => (
          <View key={term.key} className="flex-row items-start">
            <Checkbox
              checked={agreed.includes(term.key)}
              onPress={() => toggle(term.key)}
              className="flex-1"
            >
              <Text className="text-[14px]">{term.label}</Text>
              {term.note && <Text className="mt-0.5 text-[12px] text-sub">{term.note}</Text>}
            </Checkbox>
            {term.body && (
              <Pressable onPress={() => setViewing(term)} hitSlop={8}>
                <Text className="text-[13px] text-sub underline">보기</Text>
              </Pressable>
            )}
          </View>
        ))}
      </View>
      <BottomSheet visible={viewing !== null} onClose={() => setViewing(null)}>
        {viewing && (
          <View>
            <View className="flex-row items-center">
              <Pressable
                onPress={() => setViewing(null)}
                hitSlop={8}
                accessibilityLabel={t("닫기")}
              >
                <X size={22} color={colors.ink} />
              </Pressable>
              <Text className="flex-1 pr-[22px] text-center font-bold text-[16px]">
                {viewing.label.replace(/^\[.+?\]\s*/, "")}
              </Text>
            </View>
            <ScrollView style={{ maxHeight: 360 }} className="mt-5">
              <Text className="text-[14px] leading-[22px] text-sub">{viewing.body}</Text>
            </ScrollView>
            <Button
              label="동의하기"
              className="mt-6"
              onPress={() => {
                if (!agreed.includes(viewing.key)) onChange([...agreed, viewing.key]);
                setViewing(null);
              }}
            />
          </View>
        )}
      </BottomSheet>
    </View>
  );
}
