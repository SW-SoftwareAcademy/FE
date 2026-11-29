import { Check } from "lucide-react-native";
import { Pressable, View } from "react-native";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";

interface RankingCountrySheetProps {
  visible: boolean;
  value: CountryCode;
  onClose: () => void;
  onSelect: (country: CountryCode) => void;
}

const OPTIONS: CountryCode[] = ["JP", "US", "PH", "ALL"];

export default function RankingCountrySheet({
  visible,
  value,
  onClose,
  onSelect,
}: RankingCountrySheetProps) {
  const myCountry = useMyCountry();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="mb-3 font-bold text-[18px]">어느 나라 랭킹을 볼까요?</Text>
      {OPTIONS.map((country) => {
        const selected = country === value;

        return (
          <Pressable
            key={country}
            onPress={() => {
              onSelect(country);
              onClose();
            }}
            className={`h-12 flex-row items-center justify-between rounded-xl px-3.5 ${selected ? "bg-tint" : ""}`}
          >
            <View className="flex-row items-center gap-2">
              <Text className={`text-[15px] ${selected ? "font-bold" : ""}`}>
                {COUNTRY_LABEL[country]}
              </Text>
              {country === myCountry && (
                <Text className="font-medium text-[12px] text-navy">현재 내 위치</Text>
              )}
            </View>
            {selected && <Check size={18} color={colors.navy} />}
          </Pressable>
        );
      })}
      <Text className="mt-4 text-[12px] text-sub">랭킹만 바뀌고 현재 내 위치는 그대로예요</Text>
    </BottomSheet>
  );
}
