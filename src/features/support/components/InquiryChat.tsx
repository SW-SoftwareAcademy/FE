// 1:1 문의 대화 화면 공통 조각 (고객센터 1:1 문의 · 작가 1:1 문의). 실시간 채팅은 아니다
import { ArrowUp, Headset, Lock } from "lucide-react-native";
import { type ComponentRef, type ReactNode, useEffect, useRef } from "react";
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
import { type ChatEntry, INQUIRY_CONTENT_MAX } from "@/features/support/lib/inquiryChat";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import { useT } from "@/shared/i18n";
import { colors, fonts } from "@/shared/theme/colors";

// 카카오톡처럼: 연한 배경 · 내 말풍선 오른쪽 · 상대 말풍선 왼쪽(프로필 + 이름)
const CHAT_BG = "#EEF0F7";
const BUBBLE_MAX = "78%";

function SupportAvatar() {
  return (
    <View className="h-9 w-9 items-center justify-center rounded-[14px] bg-navy">
      <Headset size={18} color="#FFFFFF" />
    </View>
  );
}

export function AnswerBubble({
  name,
  text,
  original,
  time,
  avatar,
}: {
  name: string;
  text: string;
  // 작가 답변이 기계 번역됐을 때만 있는 원문 (원문 보기)
  original?: string;
  time?: string;
  // 기본은 고객센터 아이콘
  avatar?: ReactNode;
}) {
  return (
    <View className="flex-row gap-2">
      {avatar ?? <SupportAvatar />}
      <View className="flex-1">
        <Text className="text-[12px] text-sub">{name}</Text>
        <View className="mt-1 flex-row items-end gap-1.5">
          <View
            className="rounded-2xl rounded-tl-[4px] bg-card px-3 py-2"
            style={{ maxWidth: BUBBLE_MAX }}
          >
            <TranslatedText
              className="text-[14px] leading-[20px]"
              text={text}
              original={original}
            />
          </View>
          {time ? <Text className="text-[10px] text-sub">{time}</Text> : null}
        </View>
      </View>
    </View>
  );
}

function ChatRow({ entry, answerAvatar }: { entry: ChatEntry; answerAvatar?: ReactNode }) {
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
    return (
      <AnswerBubble
        name={entry.name}
        text={entry.text}
        original={entry.original}
        time={entry.time}
        avatar={answerAvatar}
      />
    );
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
        {entry.secret ? (
          <View className="mb-0.5 flex-row items-center gap-1">
            <Lock size={11} color="rgba(255,255,255,0.7)" />
            <Text className="font-bold text-[11px] text-white/70">비밀글</Text>
          </View>
        ) : null}
        {entry.category ? (
          <Text className="mb-0.5 font-bold text-[11px] text-white/70">[{entry.category}]</Text>
        ) : null}
        <Text className="text-[14px] leading-[20px] text-white">{entry.text}</Text>
      </View>
    </View>
  );
}

// 입력창 + 보내기 버튼. 위쪽(문의 종류 · 비밀글 등)은 화면마다 다르게 넣는다
export function InquiryComposer({
  top,
  text,
  onChangeText,
  placeholder,
  ready,
  sending,
  onSubmit,
}: {
  top: ReactNode;
  text: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  ready: boolean;
  sending: boolean;
  onSubmit: () => void;
}) {
  const t = useT();

  return (
    <View className="border-t border-line bg-paper px-3 pb-2 pt-2.5">
      {top}
      <View className="mt-2 flex-row items-end gap-2">
        <TextInput
          value={text}
          onChangeText={(value) => onChangeText(value.slice(0, INQUIRY_CONTENT_MAX))}
          placeholder={t(placeholder)}
          placeholderTextColor="#A8A8A8"
          multiline
          className="max-h-[120px] min-h-[40px] flex-1 rounded-[20px] border border-line bg-card px-4 py-2.5 text-[15px] text-ink"
          style={[NO_FONT_PADDING, { fontFamily: fonts.regular }]}
          accessibilityLabel={t("문의 내용")}
        />
        <Pressable
          onPress={onSubmit}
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

interface InquiryChatScreenProps {
  title: string;
  // 대화 맨 위 인사 말풍선
  greeting: ReactNode;
  entries: ChatEntry[];
  loading: boolean;
  error: unknown;
  refetch: () => void;
  composer: ReactNode;
  answerAvatar?: ReactNode;
}

export default function InquiryChatScreen({
  title,
  greeting,
  entries,
  loading,
  error,
  refetch,
  composer,
  answerAvatar,
}: InquiryChatScreenProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // 새 대화가 생기면 맨 아래로
  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: false });
  }, [entries.length]);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title={title} />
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
          {greeting}
          {entries.map((entry) => (
            <ChatRow key={entry.key} entry={entry} answerAvatar={answerAvatar} />
          ))}
          {loading && !error && <ActivityIndicator color={colors.sub} />}
          {/* 지난 문의를 못 불러와도 새 문의는 보낼 수 있게 대화 안에서 다시 시도 */}
          {Boolean(error) && (
            <Pressable onPress={refetch} className="items-center py-2" accessibilityRole="button">
              <Text className="text-[12px] text-sub">
                {getApiErrorMessage(error, "지난 문의를 불러오지 못했어요")}
              </Text>
              <Text className="mt-1 font-bold text-[12px] text-navy">다시 시도</Text>
            </Pressable>
          )}
        </ScrollView>
        {composer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
