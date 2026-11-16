import { Check, ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import { SORT_LABEL } from "@/features/artist/constants";
import type { ArtistSort } from "@/features/artist/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface ArtistSortMenuProps {
  value: ArtistSort;
  onChange: (sort: ArtistSort) => void;
}

export default function ArtistSortMenu({ value, onChange }: ArtistSortMenuProps) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState({ top: 0, right: 20 });
  const Chevron = open ? ChevronDown : ChevronUp;

  return (
    <View>
      <Pressable
        onPress={(event) => {
          const { pageY } = event.nativeEvent;
          setAnchor({ top: pageY + 16, right: 20 });
          setOpen(true);
        }}
        className="flex-row items-center gap-1"
        hitSlop={8}
      >
        <Text className="font-medium text-[14px]">{SORT_LABEL[value]}</Text>
        <Chevron size={16} color={colors.ink} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1" onPress={() => setOpen(false)}>
          <View
            className="absolute w-[174px] rounded-xl bg-card py-2"
            style={{
              top: anchor.top,
              right: anchor.right,
              shadowColor: "#000",
              shadowOpacity: 0.12,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 6,
            }}
          >
            {(Object.keys(SORT_LABEL) as ArtistSort[]).map((sort) => {
              const selected = sort === value;

              return (
                <Pressable
                  key={sort}
                  onPress={() => {
                    onChange(sort);
                    setOpen(false);
                  }}
                  className="h-[38px] flex-row items-center justify-between px-4"
                >
                  <Text className={`text-[14px] ${selected ? "font-bold text-navy" : ""}`}>
                    {SORT_LABEL[sort]}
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
