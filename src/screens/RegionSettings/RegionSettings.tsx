import { Check, ChevronRight } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import { countryLabel } from "@/features/mypage/lib/toMyProfile";
import CountrySheet from "@/features/settings/components/CountrySheet";
import { CURRENCIES, LANGUAGES } from "@/features/settings/constants";
import useUpdateLocale from "@/features/settings/hooks/useUpdateLocale";
import type { CurrencyCode, LanguageCode } from "@/features/settings/store/settingsStore";
import { ACTIVE_STATUS_ORDER } from "@/features/ticket/constants";
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="border-b-8 border-[#F5F3EE] px-5 pb-2 pt-4">
      <Text className="mb-1 font-bold text-[12px] text-sub">{title}</Text>
      {children}
    </View>
  );
}

function OptionRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="h-[50px] flex-row items-center justify-between"
      accessibilityState={{ selected }}
    >
      <Text className={`text-[16px] ${selected ? "font-bold text-navy" : ""}`}>{label}</Text>
      {selected && <Check size={18} color={colors.navy} />}
    </Pressable>
  );
}

export default function RegionSettings() {
  const t = useT();
  const { data: profile, isPending, isError, error, refetch } = useMyProfileQuery();
  const updateLocale = useUpdateLocale();
  const { tickets } = useMyTickets();
  const showToast = useToastStore((state) => state.show);
  const [countrySheetVisible, setCountrySheetVisible] = useState(false);
  const activeCount = tickets.filter((ticket) =>
    (ACTIVE_STATUS_ORDER as string[]).includes(ticket.status),
  ).length;

  if (isPending || isError) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="국가 · 언어 · 통화" />
        {isError ? (
          <QueryErrorView error={error} onRetry={() => refetch()} />
        ) : (
          <ActivityIndicator className="pt-20" color={colors.sub} />
        )}
      </SafeAreaView>
    );
  }

  const { language, currency } = profile;
  const onError = (saveError: unknown) =>
    showToast(getApiErrorMessage(saveError, "설정을 바꾸지 못했어요"));
  const setLanguage = (preferredLanguage: LanguageCode) =>
    updateLocale.mutate({ data: { preferredLanguage } }, { onError });
  const setCurrency = (displayCurrency: CurrencyCode) =>
    updateLocale.mutate({ data: { displayCurrency } }, { onError });

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="국가 · 언어 · 통화" />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="border-b-8 border-[#F5F3EE] px-5 pb-4 pt-3">
          <Text className="font-bold text-[12px] text-sub">현재 내 위치 (필수)</Text>
          <Pressable
            onPress={() =>
              activeCount > 0
                ? showToast(t("진행 중인 뱃표 {{n}}건이 끝나면 바꿀 수 있어요", { n: activeCount }))
                : setCountrySheetVisible(true)
            }
            className="mt-2.5 h-[52px] flex-row items-center justify-between rounded-xl border border-line bg-card px-4"
          >
            <Text className="font-medium text-[16px]">{countryLabel(profile.countryCode)}</Text>
            <ChevronRight size={18} color={colors.sub} />
          </Pressable>
          <Text className="mt-2 text-[12px] text-sub">
            {activeCount > 0
              ? t("진행 중인 뱃표가 있으면 바꿀 수 없어요 · 지금 진행 중 {{n}}건", {
                  n: activeCount,
                })
              : "진행 중인 뱃표가 있으면 바꿀 수 없어요"}
          </Text>
        </View>
        <Section title="언어">
          {LANGUAGES.map((item) => (
            <OptionRow
              key={item.code}
              label={item.label}
              selected={item.code === language}
              onPress={() => setLanguage(item.code)}
            />
          ))}
        </Section>
        <Section title="통화 표시">
          {CURRENCIES.map((item) => (
            <OptionRow
              key={item.code}
              label={item.label}
              selected={item.code === currency}
              onPress={() => setCurrency(item.code)}
            />
          ))}
        </Section>
        <View className="mx-5 mt-4 rounded-xl bg-card px-4 py-3">
          <Text className="text-center text-[12px]">
            통화는 금액 표시에만 쓰여요 · 결제 금액은 바뀌지 않아요
          </Text>
        </View>
      </ScrollView>
      <CountrySheet
        visible={countrySheetVisible}
        currentCountry={profile.countryCode}
        onClose={() => setCountrySheetVisible(false)}
      />
    </SafeAreaView>
  );
}
