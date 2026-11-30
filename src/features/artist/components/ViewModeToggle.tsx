import { LayoutGrid, Rows2 } from "lucide-react-native";
import { Pressable, View } from "react-native";
import type { ArtistViewMode } from "@/features/artist/types";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface ViewModeToggleProps {
  value: ArtistViewMode;
  onChange: (mode: ArtistViewMode) => void;
}

const MODES = [
  { mode: "list", Icon: Rows2, label: "리스트로 보기" },
  { mode: "grid", Icon: LayoutGrid, label: "그리드로 보기" },
] as const;

export default function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
  const t = useT();
  return (
    <View className="flex-row rounded-lg bg-tint p-0.5">
      {MODES.map(({ mode, Icon, label }) => {
        const selected = value === mode;

        return (
          <Pressable
            key={mode}
            onPress={() => onChange(mode)}
            className={`h-7 w-8 items-center justify-center rounded-md ${selected ? "bg-card" : ""}`}
            accessibilityLabel={t(label)}
            accessibilityState={{ selected }}
          >
            <Icon size={18} color={selected ? colors.ink : colors.sub} />
          </Pressable>
        );
      })}
    </View>
  );
}
