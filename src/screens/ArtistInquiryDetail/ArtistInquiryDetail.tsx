import { useLocalSearchParams } from "expo-router";
import { Lock } from "lucide-react-native";
import { type ComponentRef, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AnswerComposer from "@/features/artistInquiry/components/AnswerComposer";
import InquiryChatRow, { CHAT_BG } from "@/features/artistInquiry/components/InquiryChatRow";
import {
  useAnswerInquiry,
  useReceivedInquiry,
} from "@/features/artistInquiry/hooks/useReceivedInquiries";
import { inquiryProjectTitle, toInquiryChat } from "@/features/artistInquiry/lib/receivedInquiry";
import { getApiErrorMessage, isApiError } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

export default function ArtistInquiryDetail() {
  const { inquiryId } = useLocalSearchParams<{ inquiryId?: string }>();
  const detailQuery = useReceivedInquiry(inquiryId);
  const detail = detailQuery.data;
  const answerMutation = useAnswerInquiry();
  const [text, setText] = useState("");
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const entries = useMemo(() => (detail ? toInquiryChat(detail) : []), [detail]);
  const waiting = detail?.status !== "ANSWERED" && !detail?.answer?.content?.trim();

  const send = async () => {
    const content = text.trim();
    if (!detail?.inquiryId || !content || answerMutation.isPending) return;
    const showToast = useToastStore.getState().show;
    try {
      await answerMutation.mutateAsync({
        inquiryId: detail.inquiryId,
        data: { content, expectedVersion: detail.version ?? 0 },
      });
      setText("");
      showToast("답변을 보냈어요");
    } catch (error) {
      if (isApiError(error) && error.status === 409) {
        // 다른 기기에서 먼저 답했거나 문의가 바뀜: 최신 내용을 다시 불러오고 쓴 글은 남겨 둔다
        showToast("문의가 이미 바뀌었어요. 최신 내용을 다시 불러왔어요");
        void detailQuery.refetch();
        return;
      }
      showToast(getApiErrorMessage(error, "답변을 보내지 못했어요"));
    }
  };

  const renderBody = () => {
    if (detailQuery.isPending) {
      return (
        <View className="flex-1 items-center justify-center" style={{ backgroundColor: CHAT_BG }}>
          <ActivityIndicator color={colors.sub} />
        </View>
      );
    }
    if (detailQuery.isError || !detail) {
      return (
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-center text-[14px] text-sub">
            {getApiErrorMessage(detailQuery.error, "문의를 불러오지 못했어요")}
          </Text>
          <Pressable
            onPress={() => detailQuery.refetch()}
            className="mt-2 py-2"
            accessibilityRole="button"
          >
            <Text className="font-bold text-[13px] text-navy">다시 시도</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <>
        <View className="flex-row items-center gap-2 border-b border-line bg-paper px-5 py-3">
          <Text className="flex-1 font-bold text-[14px]" numberOfLines={1}>
            {inquiryProjectTitle(detail)}
          </Text>
          {detail.secret && (
            <View className="flex-row items-center gap-1">
              <Lock size={13} color={colors.sub} />
              <Text className="text-[12px] text-sub">비밀 문의</Text>
            </View>
          )}
        </View>
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          style={{ backgroundColor: CHAT_BG }}
          contentContainerStyle={{ padding: 16, gap: 14 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
          keyboardShouldPersistTaps="handled"
        >
          {entries.map((entry) => (
            <InquiryChatRow key={entry.key} entry={entry} />
          ))}
        </ScrollView>
        {waiting && (
          <AnswerComposer
            value={text}
            onChange={setText}
            onSend={send}
            sending={answerMutation.isPending}
          />
        )}
      </>
    );
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="받은 문의" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {renderBody()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
