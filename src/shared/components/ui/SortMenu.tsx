import { Check, ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface SortMenuProps<T extends string> {
  value: T;
  labels: Record<T, string>;
  onChange: (value: T) => void;
  bold?: boolean;
}

export default function SortMenu<T extends string>({
  value,
  labels,
  onChange,
  bold = false,
}: SortMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(0);
  const Chevron = open ? ChevronDown : ChevronUp;

  return (
    <View>
      <Pressable
        onPress={(event) => {
          setTop(event.nativeEvent.pageY + 16);
          setOpen(true);
        }}
        className="flex-row items-center gap-1"
        hitSlop={8}
      >
        <Text className={`${bold ? "font-bold text-[13px]" : "font-medium text-[14px]"}`}>
          {labels[value]}
        </Text>
        <Chevron size={bold ? 14 : 16} color={colors.ink} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1" onPress={() => setOpen(false)}>
          <View
            className="absolute right-5 w-[174px] rounded-xl bg-card py-2"
            style={{
              top,
              shadowColor: "#000",
              shadowOpacity: 0.12,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 6,
            }}
          >
            {(Object.keys(labels) as T[]).map((key) => {
              const selected = key === value;

              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                  className="h-[38px] flex-row items-center justify-between px-4"
                >
                  <Text className={`text-[14px] ${selected ? "font-bold text-navy" : ""}`}>
                    {labels[key]}
                  </Text>
                  {selected && <Check size={16} color={colors.navy} />}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
