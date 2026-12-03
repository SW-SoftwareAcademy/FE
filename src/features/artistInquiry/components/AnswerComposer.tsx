import { ArrowUp } from "lucide-react-native";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import { ANSWER_CONTENT_MAX } from "@/features/artistInquiry/lib/receivedInquiry";
import { useT } from "@/shared/i18n";
import { colors, fonts } from "@/shared/theme/colors";
import { NO_FONT_PADDING } from "@/shared/components/ui/Text";

// 1:1 문의 입력창과 같은 모양 (문의 종류 칩 없이 답변만)
export default function AnswerComposer({
  value,
  onChange,
  onSend,
  sending,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  sending: boolean;
}) {
  const t = useT();
  const ready = value.trim().length > 0 && !sending;

  return (
    <View className="border-t border-line bg-paper px-3 pb-2 pt-2.5">
      <View className="flex-row items-end gap-2">
        <TextInput
          value={value}
          onChangeText={(text) => onChange(text.slice(0, ANSWER_CONTENT_MAX))}
          placeholder={t("답변을 입력해 주세요")}
          placeholderTextColor="#A8A8A8"
          multiline
          className="max-h-[120px] min-h-[40px] flex-1 rounded-[20px] border border-line bg-card px-4 py-2.5 text-[15px] text-ink"
          style={[NO_FONT_PADDING, { fontFamily: fonts.regular }]}
          accessibilityLabel={t("답변 내용")}
        />
        <Pressable
          onPress={onSend}
          disabled={!ready}
          className={`h-10 w-10 items-center justify-center rounded-full ${
            ready ? "bg-navy active:bg-navy-pressed" : "bg-line"
          }`}
          accessibilityRole="button"
          accessibilityLabel={t("답변 보내기")}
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
