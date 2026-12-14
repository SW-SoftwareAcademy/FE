import { useState } from "react";
import { View } from "react-native";
import InquiryChatScreen, {
  AnswerBubble,
  InquiryComposer,
} from "@/features/support/components/InquiryChat";
import useInquiryChat, { useSendInquiry } from "@/features/support/hooks/useInquiryChat";
import { INQUIRY_CATEGORY_LABEL, type InquiryCategory } from "@/features/support/lib/inquiryChat";
import { getApiErrorMessage } from "@/shared/api/apiError";
import Chip from "@/shared/components/ui/Chip";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";

function Greeting() {
  return (
    <AnswerBubble
      name="조각보 고객센터"
      text={
        "안녕하세요, 조각보 고객센터예요.\n문의 종류를 고르고 궁금한 점을 남겨 주세요. 답변은 평일 10~18시에 이 대화로 보내드리고, 앱 알림으로 알려드려요."
      }
    />
  );
}

function Composer() {
  const isArtist = useSessionStore((state) => state.user?.artistReview === "approved");
  const { send, sending } = useSendInquiry();
  const [category, setCategory] = useState<InquiryCategory>();
  const [text, setText] = useState("");
  // 정산 문의는 작가만 (서버 규칙)
  const categories: InquiryCategory[] = isArtist
    ? ["SHIPPING", "PAYMENT", "SETTLEMENT"]
    : ["SHIPPING", "PAYMENT"];
  const ready = Boolean(category && text.trim()) && !sending;

  const submit = async () => {
    if (!category) {
      useToastStore.getState().show("문의 종류를 골라 주세요");
      return;
    }
    if (!ready) return;
    try {
      await send(category, text);
      setText("");
    } catch (error) {
      useToastStore.getState().show(getApiErrorMessage(error, "문의를 보내지 못했어요"));
    }
  };

  return (
    <InquiryComposer
      top={
        <View className="flex-row gap-2 px-1">
          {categories.map((code) => (
            <Chip
              key={code}
              label={INQUIRY_CATEGORY_LABEL[code]}
              selected={category === code}
              onPress={() => setCategory(code)}
            />
          ))}
        </View>
      }
      text={text}
      onChangeText={setText}
      placeholder={category ? "문의 내용을 입력해 주세요" : "먼저 문의 종류를 골라 주세요"}
      ready={ready}
      sending={sending}
      onSubmit={submit}
    />
  );
}

export default function SupportInquiry() {
  const { entries, loading, error, refetch } = useInquiryChat();

  return (
    <InquiryChatScreen
      title="1:1 문의"
      greeting={<Greeting />}
      entries={entries}
      loading={loading}
      error={error}
      refetch={refetch}
      composer={<Composer />}
    />
  );
}
