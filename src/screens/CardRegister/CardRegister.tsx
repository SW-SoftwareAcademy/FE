import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { Check, ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import {
  detectBrand,
  formatCardNumber,
  formatCvc,
  formatExpiry,
  formatHolder,
  lastFour,
  parseExpiry,
} from "@/features/paymentMethod/lib/cardFormat";
import { type CardFormValues, cardSchema } from "@/features/paymentMethod/schema";
import BackHeader from "@/shared/components/layout/BackHeader";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import FormField, { inputClassName } from "@/shared/components/ui/FormField";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";

const VERIFY_DELAY = 900;
const PLACEHOLDER = "#A29A83";
const BILLING_COUNTRIES: CardFormValues["country"][] = ["JP", "US", "PH"];

const DEFAULT_VALUES: CardFormValues = {
  number: "",
  expiry: "",
  cvc: "",
  holder: "",
  country: MY_COUNTRY,
  postalCode: "",
};

const inputStyle = { fontFamily: fonts.regular };

export default function CardRegister() {
  const t = useT();
  const myCountry = useMyCountry();
  const [countryOpen, setCountryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const addCard = usePaymentMethodStore((state) => state.addCard);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<CardFormValues>({
    resolver: zodResolver(cardSchema),
    defaultValues: { ...DEFAULT_VALUES, country: myCountry },
    mode: "onTouched",
  });

  const submit = handleSubmit((values) => {
    setSubmitting(true);
    setTimeout(() => {
      const { month, year } = parseExpiry(values.expiry);
      addCard({
        last4: lastFour(values.number),
        brand: detectBrand(values.number),
        expiryLabel: `${year}.${String(month).padStart(2, "0")}`,
      });
      useToastStore.getState().show("카드를 등록했어요");
      router.back();
    }, VERIFY_DELAY);
  });

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="카드 등록" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text className="font-bold text-[22px]">카드를 등록해 주세요</Text>
          <Text className="mt-1.5 text-[14px] text-sub">목표가 모이면 이 카드로 결제돼요</Text>

          <Controller
            control={control}
            name="number"
            render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
              <FormField label="카드 번호" error={error?.message} className="mt-7">
                <TextInput
                  value={value}
                  onChangeText={(text) => onChange(formatCardNumber(text))}
                  onBlur={onBlur}
                  keyboardType="number-pad"
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor={PLACEHOLDER}
                  className={inputClassName(error?.message)}
                  style={[NO_FONT_PADDING, inputStyle]}
                />
              </FormField>
            )}
          />

          <View className="mt-5 flex-row gap-3">
            <Controller
              control={control}
              name="expiry"
              render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
                <FormField label="유효기간" error={error?.message} className="flex-1">
                  <TextInput
                    value={value}
                    onChangeText={(text) =>
                      onChange(
                        text.length < value.length
                          ? text.replace(/\s\/\s?$/, "")
                          : formatExpiry(text),
                      )
                    }
                    onBlur={onBlur}
                    keyboardType="number-pad"
                    placeholder="MM / YY"
                    placeholderTextColor={PLACEHOLDER}
                    className={inputClassName(error?.message)}
                    style={[NO_FONT_PADDING, inputStyle]}
                  />
                </FormField>
              )}
            />
            <Controller
              control={control}
              name="cvc"
              render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
                <FormField label="CVC" error={error?.message} className="flex-1">
                  <TextInput
                    value={value}
                    onChangeText={(text) => onChange(formatCvc(text))}
                    onBlur={onBlur}
                    keyboardType="number-pad"
                    secureTextEntry
                    placeholder={t("3자리")}
                    placeholderTextColor={PLACEHOLDER}
                    className={inputClassName(error?.message)}
                    style={[NO_FONT_PADDING, inputStyle]}
                  />
                </FormField>
              )}
            />
          </View>

          <Controller
            control={control}
            name="holder"
            render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
              <FormField label="카드 소유자 이름 (영문)" error={error?.message} className="mt-5">
                <TextInput
                  value={value}
                  onChangeText={(text) => onChange(formatHolder(text))}
                  onBlur={onBlur}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  placeholder="HANA KIM"
                  placeholderTextColor={PLACEHOLDER}
                  className={inputClassName(error?.message)}
                  style={[NO_FONT_PADDING, inputStyle]}
                />
              </FormField>
            )}
          />

          <View className="mt-5 flex-row gap-3">
            <Controller
              control={control}
              name="country"
              render={({ field: { value, onChange } }) => (
                <FormField label="청구지 나라" className="flex-1">
                  <Pressable
                    onPress={() => setCountryOpen(true)}
                    className="h-12 flex-row items-center justify-between rounded-xl border border-line bg-card px-4"
                  >
                    <Text className="text-[15px]">{COUNTRY_LABEL[value]}</Text>
                    <ChevronDown size={18} color={colors.sub} />
                  </Pressable>
                  <BottomSheet visible={countryOpen} onClose={() => setCountryOpen(false)}>
                    <Text className="font-bold text-[18px]">청구지 나라</Text>
                    <View className="mt-4 gap-1 pb-2">
                      {BILLING_COUNTRIES.map((code) => (
                        <Pressable
                          key={code}
                          onPress={() => {
                            onChange(code);
                            setCountryOpen(false);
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
                </FormField>
              )}
            />
            <Controller
              control={control}
              name="postalCode"
              render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
                <FormField label="우편번호" error={error?.message} className="flex-1">
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="characters"
                    placeholder="150-0001"
                    placeholderTextColor={PLACEHOLDER}
                    className={inputClassName(error?.message)}
                    style={[NO_FONT_PADDING, inputStyle]}
                  />
                </FormField>
              )}
            />
          </View>

          <View className="mt-6 rounded-xl bg-tint px-4 py-3.5">
            <Text className="text-[13px] leading-[21px] text-sub">
              카드 정보는 결제 대행사에 안전하게 저장돼요. JOGAKBO는 카드 번호를 직접 저장하지
              않아요
            </Text>
          </View>
        </ScrollView>

        <View className="items-center gap-2.5 bg-paper px-5 pb-3 pt-3">
          <Pressable
            onPress={() => submit()}
            disabled={!isValid || submitting}
            className={`h-[52px] w-full flex-row items-center justify-center gap-2 rounded-xl ${
              isValid ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"
            }`}
          >
            {submitting && <ActivityIndicator color="#FFFFFF" />}
            <Text className={`font-bold text-[15px] ${isValid ? "text-white" : "text-sub"}`}>
              {submitting ? "카드 확인 중" : "카드 등록"}
            </Text>
          </Pressable>
          <Text className="text-[12px] text-sub">
            지금은 결제되지 않아요 · 카드 확인용 ₩0 승인 알림이 올 수 있어요
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
