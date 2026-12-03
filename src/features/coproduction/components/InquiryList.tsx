import { ChevronRight, CornerDownRight, Lock } from "lucide-react-native";
import { router } from "expo-router";
import { Fragment, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import type { Inquiry } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import { colors } from "@/shared/theme/colors";

// 작가 1:1 문의 대화로. 작가 미리보기처럼 공동제작 번호가 없으면 열지 않는다
const openInquiry = (projectId?: string) => {
  if (!projectId) return;
  if (requireLogin("로그인하고 문의해요")) {
    router.push({
      pathname: "/coproductions/[coproductionId]/inquiry",
      params: { coproductionId: projectId },
    });
  }
};
const openSupport = () => router.push("/support");

function InquiryItem({ inquiry }: { inquiry: Inquiry }) {
  return (
    <View className="py-5">
      <View
        className={`self-start rounded-full border px-2 py-0.5 ${inquiry.answered ? "border-navy" : "border-sub"}`}
      >
        <Text className={`font-medium text-[12px] ${inquiry.answered ? "text-navy" : "text-sub"}`}>
          {inquiry.answered ? "답변 완료" : "답변 대기"}
        </Text>
      </View>
      {inquiry.secret ? (
        <View className="mt-3 flex-row items-center gap-1.5">
          <Lock size={16} color={colors.sub} />
          <Text className="text-[15px] text-sub">비밀 댓글이에요</Text>
        </View>
      ) : (
        <View className="mt-3">
          <TranslatedText
            className="font-bold text-[15px]"
            text={inquiry.question}
            original={inquiry.questionOriginal}
          />
        </View>
      )}
      <Text className="mt-1 text-[12px] text-sub">
        {inquiry.author} · {inquiry.createdAt}
      </Text>
      {inquiry.answer && (
        <View className="mt-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <CornerDownRight size={16} color={colors.navy} />
              <Text className="font-bold text-[13px] text-navy">{inquiry.answer.author}</Text>
            </View>
            {inquiry.answer.createdAt.length > 0 && (
              <Text className="text-[12px] text-sub">{inquiry.answer.createdAt}</Text>
            )}
          </View>
          <View className="ml-[22px] mt-1.5">
            <TranslatedText
              className="text-[14px] leading-[21px]"
              text={inquiry.answer.text}
              original={inquiry.answer.textOriginal}
            />
          </View>
        </View>
      )}
    </View>
  );
}

interface InquiryListProps {
  inquiries: Inquiry[];
  // 문의하기 대상 공동제작 (없으면 버튼이 동작하지 않는다)
  projectId?: string;
  totalCount?: number;
  footer?: ReactNode;
}

export default function InquiryList({
  inquiries,
  projectId,
  totalCount,
  footer,
}: InquiryListProps) {
  return (
    <View className="px-5 pt-6">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Text className="font-bold text-[18px]">작가에게 문의</Text>
          <Text className="font-bold text-[18px] text-coral">{totalCount ?? inquiries.length}</Text>
        </View>
        <Pressable
          onPress={() => openInquiry(projectId)}
          className="h-8 justify-center rounded-full border border-navy px-3"
        >
          <Text className="font-medium text-[13px] text-navy">문의하기</Text>
        </Pressable>
      </View>
      <View className="mt-4 flex-row items-center justify-between rounded-xl bg-tint px-4 py-3">
        <Text className="text-[13px] leading-[20px]">
          {"배송·결제·환불 문의는\n고객센터에서 더 빨리 답해 드려요"}
        </Text>
        <Pressable onPress={openSupport} className="flex-row items-center gap-0.5" hitSlop={6}>
          <Text className="font-medium text-[13px] text-navy">고객센터 가기</Text>
          <ChevronRight size={14} color={colors.navy} />
        </Pressable>
      </View>
      <View className="mt-4">
        {inquiries.map((inquiry, index) => (
          <Fragment key={inquiry.id}>
            {index > 0 && <View className="h-px bg-line" />}
            <InquiryItem inquiry={inquiry} />
          </Fragment>
        ))}
      </View>
      {footer}
      <Text className="text-[12px] text-sub">작가 답변은 보통 1~2일 걸려요</Text>
    </View>
  );
}
