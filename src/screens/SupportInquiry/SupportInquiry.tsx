import { ArrowUp, Headset } from "lucide-react-native";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useInquiryChat, { useSendInquiry } from "@/features/support/hooks/useInquiryChat";
import {
  type ChatEntry,
  INQUIRY_CATEGORY_LABEL,
  INQUIRY_CONTENT_MAX,
  type InquiryCategory,
} from "@/features/support/lib/inquiryChat";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

// 카카오톡처럼: 연한 배경 · 내 말풍선 오른쪽 · 상대 말풍선 왼쪽(프로필 + 이름)
const CHAT_BG = "#EEF0F7";
const BUBBLE_MAX = "78%";

function Greeting() {
  return (
    <AnswerBubble
      name="조각보 고객센터"
      text={
        "안녕하세요, 조각보 고객센터예요.\n문의 종류를 고르고 궁금한 점을 남겨 주세요. 답변은 평일 10~18시에 이 대화와 가입한 이메일로 보내드려요."
      }
    />
  );
}

function AnswerBubble({ name, text, time }: { name: string; text: string; time?: string }) {
  return (
    <View className="flex-row gap-2">
      <View className="h-9 w-9 items-center justify-center rounded-[14px] bg-navy">
        <Headset size={18} color="#FFFFFF" />
      </View>
      <View className="flex-1">
        <Text className="text-[12px] text-sub">{name}</Text>
        <View className="mt-1 flex-row items-end gap-1.5">
          <View
            className="rounded-2xl rounded-tl-[4px] bg-card px-3 py-2"
            style={{ maxWidth: BUBBLE_MAX }}
          >
            <Text className="text-[14px] leading-[20px]">{text}</Text>
          </View>
          {time ? <Text className="text-[10px] text-sub">{time}</Text> : null}
        </View>
      </View>
    </View>
  );
}

function ChatRow({ entry }: { entry: ChatEntry }) {
  if (entry.type === "date") {
    return (
      <View className="items-center">
        <View className="rounded-full bg-black/10 px-3 py-1">
          <Text className="text-[11px] text-[#4D4D4D]">{entry.label}</Text>
        </View>
      </View>
    );
  }
  if (entry.type === "answer") {
    return <AnswerBubble name={entry.name} text={entry.text} time={entry.time} />;
  }

  return (
    <View className="flex-row items-end justify-end gap-1.5">
      <View className="items-end">
        {entry.waiting && <Text className="font-bold text-[10px] text-coral">답변 대기</Text>}
        <Text className="text-[10px] text-sub">{entry.time}</Text>
      </View>
      <View
        className="rounded-2xl rounded-tr-[4px] bg-navy px-3 py-2"
        style={{ maxWidth: BUBBLE_MAX }}
      >
        {entry.category ? (
          <Text className="mb-0.5 font-bold text-[11px] text-white/70">[{entry.category}]</Text>
        ) : null}
        <Text className="text-[14px] leading-[20px] text-white">{entry.text}</Text>
      </View>
    </View>
  );
}

function Composer() {
  const t = useT();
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
    <View className="border-t border-line bg-paper px-3 pb-2 pt-2.5">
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
      <View className="mt-2 flex-row items-end gap-2">
        <TextInput
          value={text}
          onChangeText={(value) => setText(value.slice(0, INQUIRY_CONTENT_MAX))}
          placeholder={t(category ? "문의 내용을 입력해 주세요" : "먼저 문의 종류를 골라 주세요")}
          placeholderTextColor="#A8A8A8"
          multiline
          className="max-h-[120px] min-h-[40px] flex-1 rounded-[20px] border border-line bg-card px-4 py-2.5 text-[15px] text-ink"
          style={{ fontFamily: fonts.regular }}
          accessibilityLabel={t("문의 내용")}
        />
        <Pressable
          onPress={submit}
          disabled={sending}
          className={`h-10 w-10 items-center justify-center rounded-full ${
            ready ? "bg-navy active:bg-navy-pressed" : "bg-line"
          }`}
          accessibilityRole="button"
          accessibilityLabel={t("문의 보내기")}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <ArrowUp size={20} color={ready ? "#FFFFFF" : colors.sub} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

export default function SupportInquiry() {
  const { entries, loading, error, refetch } = useInquiryChat();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // 새 대화가 생기면 맨 아래로
  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: false });
  }, [entries.length]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="1:1 문의" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          style={{ backgroundColor: CHAT_BG }}
          contentContainerStyle={{ padding: 16, gap: 14 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
          keyboardShouldPersistTaps="handled"
        >
          <Greeting />
          {entries.map((entry) => (
            <ChatRow key={entry.key} entry={entry} />
          ))}
          {loading && !error && <ActivityIndicator color={colors.sub} />}
          {/* 지난 문의를 못 불러와도 새 문의는 보낼 수 있게 대화 안에서 다시 시도 */}
          {error && (
            <Pressable onPress={refetch} className="items-center py-2" accessibilityRole="button">
              <Text className="text-[12px] text-sub">
                {getApiErrorMessage(error, "지난 문의를 불러오지 못했어요")}
              </Text>
              <Text className="mt-1 font-bold text-[12px] text-navy">다시 시도</Text>
            </Pressable>
          )}
        </ScrollView>
        <Composer />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
