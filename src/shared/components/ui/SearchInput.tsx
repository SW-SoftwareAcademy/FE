import { CircleX } from "lucide-react-native";
import { Pressable, TextInput, View } from "react-native";
import SearchFieldIcon from "@/assets/icons/common/search-field.svg";
import { colors, fonts } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";
import { NO_FONT_PADDING } from "@/shared/components/ui/Text";

interface SearchInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  active?: boolean;
  maxLength?: number;
  className?: string;
}

export default function SearchInput({
  value,
  onChangeText,
  onSubmit,
  placeholder = "작가 이름이나 작품으로 찾기",
  active = false,
  maxLength,
  className = "",
}: SearchInputProps) {
  const t = useT();
  return (
    <View
      className={`h-[45px] flex-row items-center gap-2.5 rounded-xl border bg-card px-3 ${
        active ? "border-navy" : "border-line"
      } ${className}`}
    >
      <SearchFieldIcon width={18} height={18} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={t(placeholder)}
        placeholderTextColor={colors.sub}
        returnKeyType="search"
        maxLength={maxLength}
        className="flex-1 text-[15px] text-ink"
        style={[NO_FONT_PADDING, { fontFamily: fonts.regular, paddingVertical: 0 }]}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText("")} hitSlop={8} accessibilityLabel={t("검색어 지우기")}>
          <CircleX size={18} color={colors.card} fill={colors.line} />
        </Pressable>
      )}
    </View>
  );
}
