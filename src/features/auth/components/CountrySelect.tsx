import { Check, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { SIGNUP_COUNTRIES, type SignupCountry } from "@/features/auth/constants";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";

interface CountrySelectProps {
  value: SignupCountry;
  onChange: (value: SignupCountry) => void;
}

export default function CountrySelect({ value, onChange }: CountrySelectProps) {
  const [open, setOpen] = useState(false);

  return (
    <View>
      <Text className="mb-2 font-medium text-[13px] text-[#4D4D4D]">현재 내 위치 (필수)</Text>
      <Pressable
        onPress={() => setOpen(true)}
        className="h-[52px] flex-row items-center justify-between rounded-[10px] border border-line bg-card px-4"
      >
        <Text className="font-medium text-[15px]">{COUNTRY_LABEL[value]}</Text>
        <ChevronRight size={18} color={colors.sub} />
      </Pressable>
      <Text className="mt-1.5 text-[12px] text-sub">
        이 나라로 갈 수 있는 공동제작만 보여요 · 마이페이지에서 바꿀 수 있어요
      </Text>
      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <Text className="font-bold text-[18px]">현재 내 위치</Text>
        <Text className="mt-1 text-[13px] text-sub">굿즈를 받을 나라를 골라 주세요</Text>
        <View className="mt-4 gap-1 pb-2">
          {SIGNUP_COUNTRIES.map((code) => (
            <Pressable
              key={code}
              onPress={() => {
                onChange(code);
                setOpen(false);
              }}
              className={`h-12 flex-row items-center justify-between rounded-xl px-4 ${
                code === value ? "bg-tint" : ""
              }`}
            >
              <Text className="font-medium text-[15px]">{COUNTRY_LABEL[code]}</Text>
              {code === value && <Check size={18} color={colors.navy} />}
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    </View>
  );
}
