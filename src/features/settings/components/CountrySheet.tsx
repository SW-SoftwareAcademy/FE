import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { countryLabel } from "@/features/mypage/lib/toMyProfile";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { useGetCountries } from "@/shared/api/generated/common/common";
import { useUpdateMyLocale } from "@/shared/api/generated/member/member";
import type { CountriesResponse } from "@/shared/api/generated/model";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

interface CountrySheetProps {
  visible: boolean;
  currentCountry?: string;
  onClose: () => void;
}

// 배송 가능한 나라만 고를 수 있다
const toShippingCountries = ({ countries = [] }: CountriesResponse) =>
  countries.flatMap(({ countryCode, name, shippingSupported }) =>
    countryCode && shippingSupported
      ? [{ code: countryCode, name: name || countryLabel(countryCode) }]
      : [],
  );

export default function CountrySheet({ visible, currentCountry, onClose }: CountrySheetProps) {
  // 고르기 전에는 지금 나라가 선택된 상태
  const [picked, setPicked] = useState<string>();
  const selected = picked ?? currentCountry;
  const close = () => {
    setPicked(undefined);
    onClose();
  };
  const showToast = useToastStore((state) => state.show);
  const {
    data: countries,
    isPending,
    isError,
    refetch,
  } = useGetCountries(undefined, {
    query: { enabled: visible, select: toShippingCountries, staleTime: STALE_TIME.static },
  });
  const updateLocale = useUpdateMyLocale({
    mutation: {
      onSuccess: () => {
        invalidateApi("/api/v1/members/me");
        showToast("나라를 바꿨어요");
        close();
      },
      // 탑승부터 수령 전까지는 바꿀 수 없다(MEMBER409_02) · 서버 문구를 그대로 보여 준다
      onError: (error) => showToast(getApiErrorMessage(error, "나라를 바꾸지 못했어요")),
    },
  });

  const changed = Boolean(selected) && selected !== currentCountry;

  return (
    <BottomSheet visible={visible} onClose={close}>
      <Text className="font-bold text-[20px]">어느 나라에 계세요?</Text>
      <Text className="mt-1 text-[13px] text-sub">굿즈를 받을 나라로 골라 주세요</Text>
      <View className="mt-4 min-h-[96px]">
        {isPending ? (
          <ActivityIndicator className="pt-6" color={colors.sub} />
        ) : isError ? (
          <Pressable onPress={() => refetch()} className="items-center pt-6">
            <Text className="text-[14px] text-sub">나라 목록을 불러오지 못했어요 · 다시 시도</Text>
          </Pressable>
        ) : (
          countries.map((country) => {
            const isSelected = selected === country.code;
            return (
              <Pressable
                key={country.code}
                onPress={() => setPicked(country.code)}
                className="h-12 flex-row items-center gap-3"
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <View
                  className={`h-5 w-5 items-center justify-center rounded-full border ${isSelected ? "border-navy" : "border-line"}`}
                >
                  {isSelected && <View className="h-2.5 w-2.5 rounded-full bg-navy" />}
                </View>
                <Text className={`text-[15px] ${isSelected ? "font-bold text-navy" : ""}`}>
                  {country.name}
                </Text>
              </Pressable>
            );
          })
        )}
      </View>
      <Button
        label="바꾸기"
        className="mt-4"
        disabled={!changed || updateLocale.isPending}
        onPress={() => selected && updateLocale.mutate({ data: { countryCode: selected } })}
      />
    </BottomSheet>
  );
}
