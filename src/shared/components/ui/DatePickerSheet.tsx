import { useT } from "@/shared/i18n";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const fromDateKey = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const formatDateKey = (key: string) => key.replaceAll("-", ".");

export const tomorrowKey = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return toDateKey(date);
};

interface DatePickerSheetProps {
  visible: boolean;
  title: string;
  value?: string;
  minDate: string;
  onClose: () => void;
  onSelect: (dateKey: string) => void;
}

export default function DatePickerSheet({
  visible,
  title,
  value,
  minDate,
  onClose,
  onSelect,
}: DatePickerSheetProps) {
  const t = useT();
  const [draft, setDraft] = useState(value);
  const [month, setMonth] = useState(() => {
    const base = fromDateKey(value ?? minDate);
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const firstWeekday = month.getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const minMonth = fromDateKey(minDate);
  const canGoPrev =
    month.getFullYear() > minMonth.getFullYear() ||
    (month.getFullYear() === minMonth.getFullYear() && month.getMonth() > minMonth.getMonth());

  const moveMonth = (delta: number) =>
    setMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">{title}</Text>
      <View className="mt-4 flex-row items-center justify-between">
        <Pressable
          onPress={() => moveMonth(-1)}
          disabled={!canGoPrev}
          hitSlop={8}
          accessibilityLabel={t("이전 달")}
        >
          <ChevronLeft size={22} color={canGoPrev ? colors.ink : colors.line} />
        </Pressable>
        <Text className="font-bold text-[16px]">
          {t("{{year}}년 {{month}}월", { year: month.getFullYear(), month: month.getMonth() + 1 })}
        </Text>
        <Pressable onPress={() => moveMonth(1)} hitSlop={8} accessibilityLabel={t("다음 달")}>
          <ChevronRight size={22} color={colors.ink} />
        </Pressable>
      </View>
      <View className="mt-3 flex-row">
        {WEEKDAYS.map((day) => (
          <Text key={day} className="flex-1 text-center text-[12px] text-sub">
            {day}
          </Text>
        ))}
      </View>
      <View className="mt-1 flex-row flex-wrap">
        {cells.map((day, index) => {
          if (day === null) return <View key={`blank-${index}`} style={{ width: "14.2857%" }} />;
          const key = toDateKey(new Date(month.getFullYear(), month.getMonth(), day));
          const disabled = key < minDate;
          const selected = key === draft;

          return (
            <Pressable
              key={key}
              onPress={() => setDraft(key)}
              disabled={disabled}
              style={{ width: "14.2857%" }}
              className="h-11 items-center justify-center"
              accessibilityLabel={t("{{month}}월 {{day}}일", { month: month.getMonth() + 1, day })}
              accessibilityState={{ selected, disabled }}
            >
              <View
                className={`h-9 w-9 items-center justify-center rounded-full ${selected ? "bg-navy" : ""}`}
              >
                <Text
                  className={`text-[15px] ${selected ? "font-bold text-white" : disabled ? "text-line" : "text-ink"}`}
                >
                  {day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Button
        label={t("선택", { context: "action" })}
        className="mt-4"
        disabled={!draft}
        onPress={() => {
          if (draft) onSelect(draft);
        }}
      />
    </BottomSheet>
  );
}
