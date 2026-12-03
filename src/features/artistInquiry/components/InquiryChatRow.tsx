import { UserRound } from "lucide-react-native";
import { View } from "react-native";
import type { InquiryChatEntry } from "@/features/artistInquiry/lib/receivedInquiry";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import { colors } from "@/shared/theme/colors";

// 1:1 문의 대화와 같은 카카오톡 모양: 팬 질문은 왼쪽(프로필 + 이름) · 내 답변은 오른쪽(남색)
export const CHAT_BG = "#EEF0F7";
const BUBBLE_MAX = "78%";

function QuestionBubble({
  name,
  text,
  original,
  time,
  waiting,
}: {
  name: string;
  text: string;
  original?: string;
  time: string;
  waiting: boolean;
}) {
  return (
    <View className="flex-row gap-2">
      <View className="h-9 w-9 items-center justify-center rounded-[14px] bg-card">
        <UserRound size={18} color={colors.sub} />
      </View>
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
          <View>
            {waiting && <Text className="font-bold text-[10px] text-coral">답변 대기</Text>}
            {time ? <Text className="text-[10px] text-sub">{time}</Text> : null}
          </View>
        </View>
      </View>
    </View>
  );
}

function AnswerBubble({ text, time }: { text: string; time: string }) {
  return (
    <View className="flex-row items-end justify-end gap-1.5">
      {time ? <Text className="text-[10px] text-sub">{time}</Text> : null}
      <View
        className="rounded-2xl rounded-tr-[4px] bg-navy px-3 py-2"
        style={{ maxWidth: BUBBLE_MAX }}
      >
        <Text className="text-[14px] leading-[20px] text-white">{text}</Text>
      </View>
    </View>
  );
}

export default function InquiryChatRow({ entry }: { entry: InquiryChatEntry }) {
  if (entry.type === "date") {
    return (
      <View className="items-center">
        <View className="rounded-full bg-black/10 px-3 py-1">
          <Text className="text-[11px] text-[#4D4D4D]">{entry.label}</Text>
        </View>
      </View>
    );
  }
  if (entry.type === "question") {
    return (
      <QuestionBubble
        name={entry.name}
        text={entry.text}
        original={entry.original}
        time={entry.time}
        waiting={entry.waiting}
      />
    );
  }
  return <AnswerBubble text={entry.text} time={entry.time} />;
}
