import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import Checkbox from "@/shared/components/ui/Checkbox";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export type TermKey =
  | "service"
  | "privacy"
  | "age"
  | "artistService"
  | "settlement"
  | "original"
  | "noAi"
  | "marketing";

export type TermsVariant = "fan" | "artist";

interface Term {
  key: TermKey;
  label: string;
  required: boolean;
  note?: string;
  body?: string;
}

const ARTIST_TERMS: Term[] = [
  {
    key: "artistService",
    label: "[필수] 작가 이용약관",
    required: true,
    body: "제1조 (작가의 의무)\n작가는 직접 창작한 작품으로만 공동제작을 열 수 있어요.\n\n제2조 (공동제작 운영)\n목표 수량과 일정은 작가가 정하고, 출항 뒤 제작·발송 소식을 탑승자에게 알려야 해요.\n\n제3조 (제재)\n약관을 지키지 않은 공동제작은 신고를 거쳐 내려갈 수 있어요.",
  },
  {
    key: "settlement",
    label: "[필수] 정산·수수료 정책",
    required: true,
    body: "수수료\n판매 금액의 10%를 JOGAKBO 수수료로 받아요. 배송비·관세는 정산에서 빠져요.\n\n정산 시점\n카드 결제분은 발송 완료 뒤 3일 안에 관리자 확인 후 계좌로 보내요.\nUSDC 결제분은 출항할 때 작가 지갑으로 바로 보내요.",
  },
  { key: "original", label: "[필수] 직접 창작한 작품만 올려요", required: true },
  {
    key: "noAi",
    label: "[필수] AI 생성물·남의 캐릭터로 만들지 않아요",
    required: true,
  },
];

const BASE_TERMS: Term[] = [
  {
    key: "service",
    label: "[필수] 서비스 이용약관",
    required: true,
    body: "제1조 (목적)\n이 약관은 공동제작 서비스 이용과 관련한 회사와 회원의 권리, 의무 및 책임사항을 정합니다.\n\n제2조 (정의)\n'공동제작'은 작가가 굿즈 제작을 열고, 목표 수량이 모이면 제작이 확정되는 방식을 말합니다.\n'탑승'은 회원이 공동제작에 참여하는 것을 말합니다.\n\n제3조 (약관의 효력)\n이 약관은 서비스 화면에 게시하여 효력이 생깁니다.",
  },
  {
    key: "privacy",
    label: "[필수] 개인정보 수집·이용 동의",
    required: true,
    body: "수집 항목\n이메일, 닉네임, 연령대, 배송 국가\n\n수집 목적\n회원 식별, 공동제작 탑승·결제·배송 안내\n\n보관 기간\n회원 탈퇴 시까지. 결제·환불 기록은 법에 따라 5년 동안 보관해요.",
  },
  { key: "age", label: "[필수] 만 14세 이상입니다", required: true },
];

const MARKETING_TERM: Term = {
  key: "marketing",
  label: "[선택] 알림·마케팅 수신 동의",
  required: false,
  note: "공동제작 소식을 푸시 알림으로 받아요",
};

const termsOf = (variant: TermsVariant) => [
  ...BASE_TERMS,
  ...(variant === "artist" ? ARTIST_TERMS : []),
  MARKETING_TERM,
];

export const hasRequiredTerms = (agreed: TermKey[], variant: TermsVariant = "fan") =>
  termsOf(variant)
    .filter(({ required }) => required)
    .every(({ key }) => agreed.includes(key));

interface TermsAgreementProps {
  agreed: TermKey[];
  onChange: (agreed: TermKey[]) => void;
  variant?: TermsVariant;
}

export default function TermsAgreement({ agreed, onChange, variant = "fan" }: TermsAgreementProps) {
  const [viewing, setViewing] = useState<Term | null>(null);
  const TERMS = termsOf(variant);
  const allAgreed = TERMS.every(({ key }) => agreed.includes(key));
  const toggle = (key: TermKey) =>
    onChange(agreed.includes(key) ? agreed.filter((item) => item !== key) : [...agreed, key]);

  return (
    <View>
      <Text className="font-bold text-[20px]">약관에 동의해 주세요</Text>
      <Text className="mt-1.5 text-[13px] text-sub">
        필수 항목에 모두 동의하면 가입할 수 있어요
      </Text>
      <View
        className={`mt-5 rounded-2xl border bg-card px-4 py-4 ${
          allAgreed ? "border-navy" : "border-line"
        }`}
      >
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
              <Pressable onPress={() => setViewing(null)} hitSlop={8} accessibilityLabel="닫기">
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
