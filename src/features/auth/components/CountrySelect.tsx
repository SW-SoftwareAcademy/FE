import { Check, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { SIGNUP_COUNTRIES } from "@/features/auth/constants";
import { useSettingsStore } from "@/features/settings/store/settingsStore";
import { useGetCountries } from "@/shared/api/generated/common/common";
import { STALE_TIME } from "@/shared/api/queryClient";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";

interface CountryOption {
  code: string;
  name: string;
}

// 불러오기 전·실패 시에는 기본 가입 국가로 보여준다
const FALLBACK: CountryOption[] = SIGNUP_COUNTRIES.map((code) => ({
  code,
  name: COUNTRY_LABEL[code],
}));

// 서버 국가 중 배송 가능한 나라만 고른다
const useSignupCountries = () => {
  const lang = useSettingsStore((state) => state.language);
  const { data } = useGetCountries({ lang }, { query: { staleTime: STALE_TIME.static } });
  const options = (data?.countries ?? [])
    .filter((country) => country.shippingSupported && country.countryCode)
    .map((country) => ({
      code: country.countryCode ?? "",
      name: country.name ?? COUNTRY_LABEL[country.countryCode as CountryCode] ?? "",
    }));

  return options.length > 0 ? options : FALLBACK;
};

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CountrySelect({ value, onChange }: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const countries = useSignupCountries();
  const selectedName = countries.find(({ code }) => code === value)?.name ?? value;

  return (
    <View>
      <Text className="mb-2 font-medium text-[13px] text-[#4D4D4D]">현재 내 위치 (필수)</Text>
      <Pressable
        onPress={() => setOpen(true)}
        className="h-[52px] flex-row items-center justify-between rounded-[10px] border border-line bg-card px-4"
      >
        <Text className="font-medium text-[15px]">{selectedName}</Text>
        <ChevronRight size={18} color={colors.sub} />
      </Pressable>
      <Text className="mt-1.5 text-[12px] text-sub">
        이 나라로 갈 수 있는 공동제작만 보여요 · 마이페이지에서 바꿀 수 있어요
      </Text>
      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <Text className="font-bold text-[18px]">현재 내 위치</Text>
        <Text className="mt-1 text-[13px] text-sub">굿즈를 받을 나라를 골라 주세요</Text>
        <View className="mt-4 gap-1 pb-2">
          {countries.map(({ code, name }) => (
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
              <Text className="font-medium text-[15px]">{name}</Text>
              {code === value && <Check size={18} color={colors.navy} />}
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    </View>
  );
}
