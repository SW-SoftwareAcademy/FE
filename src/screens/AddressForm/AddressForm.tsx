import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { Check } from "lucide-react-native";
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
import useAddresses from "@/features/address/hooks/useAddresses";
import useSaveAddress from "@/features/address/hooks/useSaveAddress";
import { type Address, willBecomeDefault } from "@/features/address/lib/address";
import { type AddressFormValues, addressSchema } from "@/features/address/schema";
import useMyProfileQuery from "@/features/mypage/hooks/useMyProfileQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Chip from "@/shared/components/ui/Chip";
import FormField, { inputClassName } from "@/shared/components/ui/FormField";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

const PLACEHOLDER = "#A29A83";
const COUNTRIES: AddressFormValues["country"][] = ["JP", "US", "PH"];
const inputStyle = { fontFamily: fonts.regular };

type TextKey = "label" | "receiver" | "phone" | "address" | "detail";

const TEXT_FIELDS: { name: TextKey; label: string; placeholder: string }[] = [
  { name: "label", label: "배송지 이름", placeholder: "부모님 댁" },
  { name: "receiver", label: "받는 분", placeholder: "나루터지기" },
  { name: "phone", label: "연락처", placeholder: "+81 90-1234-5678" },
];

const toCountry = (code?: string) => COUNTRIES.find((item) => item === code);

interface AddressFormBodyProps {
  editing?: Address;
  autoDefault: boolean;
  myCountry?: string;
}

function AddressFormBody({ editing, autoDefault, myCountry }: AddressFormBodyProps) {
  const t = useT();
  const showToast = useToastStore((state) => state.show);
  const { save, isSaving } = useSaveAddress(editing?.id, editing?.isDefault);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    // 지원하지 않는 나라로 저장된 배송지는 나라를 다시 고르게 한다
    defaultValues: editing
      ? {
          ...editing,
          country: toCountry(editing.country) ?? ("" as AddressFormValues["country"]),
          makeDefault: editing.isDefault,
        }
      : {
          label: "",
          receiver: "",
          phone: "",
          country: toCountry(myCountry) ?? "JP",
          address: "",
          detail: "",
          makeDefault: autoDefault,
        },
    mode: "onTouched",
  });

  const submit = handleSubmit(async (values) => {
    try {
      await save(values);
      showToast(editing ? "배송지를 수정했어요" : "배송지를 추가했어요");
      router.back();
    } catch (error) {
      showToast(getApiErrorMessage(error, "배송지를 저장하지 못했어요"));
    }
  });
  const canSubmit = isValid && !isSaving;
  // 기본 배송지가 없을 때 추가하면 서버가 기본으로 정하므로 체크를 고정한다. 수정은 지정·해제 모두 된다
  const defaultLocked = !editing && autoDefault;

  const renderText = (name: TextKey, label: string, placeholder: string) => (
    <Controller
      key={name}
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <FormField label={label} error={error?.message}>
          <TextInput
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t(placeholder)}
            placeholderTextColor={PLACEHOLDER}
            keyboardType={name === "phone" ? "phone-pad" : "default"}
            className={inputClassName(error?.message)}
            style={[NO_FONT_PADDING, inputStyle]}
          />
        </FormField>
      )}
    />
  );

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title={editing ? "배송지 수정" : "배송지 추가"} />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 32,
            gap: 16,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {TEXT_FIELDS.map((field) => renderText(field.name, field.label, field.placeholder))}
          <Controller
            control={control}
            name="country"
            render={({ field: { value, onChange } }) => (
              <FormField label="국가">
                <View className="flex-row gap-2">
                  {COUNTRIES.map((code) => (
                    <Chip
                      key={code}
                      label={COUNTRY_LABEL[code]}
                      selected={code === value}
                      onPress={() => onChange(code)}
                    />
                  ))}
                </View>
              </FormField>
            )}
          />
          {renderText("address", "주소", "주소를 입력해 주세요")}
          {renderText("detail", "상세 주소", "동·호수 등")}
          <Controller
            control={control}
            name="makeDefault"
            render={({ field: { value, onChange } }) => (
              <Pressable
                onPress={() => onChange(!value)}
                disabled={defaultLocked}
                className="flex-row items-center gap-2 self-start py-1"
                accessibilityRole="checkbox"
                accessibilityState={{ checked: value, disabled: defaultLocked }}
              >
                <View
                  className={`h-[22px] w-[22px] items-center justify-center rounded-[5px] ${
                    value ? "bg-navy" : "border border-sub"
                  }`}
                >
                  {value && <Check size={15} color="#FFFFFF" strokeWidth={3} />}
                </View>
                <Text className="text-[15px]">기본 배송지로 설정</Text>
              </Pressable>
            )}
          />
        </ScrollView>
        <View className="border-t border-line bg-paper px-5 pb-3 pt-3">
          <Pressable
            onPress={() => submit()}
            disabled={!canSubmit}
            className={`h-[52px] items-center justify-center rounded-xl ${
              canSubmit ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"
            }`}
          >
            {isSaving ? (
              <ActivityIndicator color={colors.sub} />
            ) : (
              <Text className={`font-bold text-[16px] ${canSubmit ? "text-white" : "text-ink"}`}>
                저장
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function AddressForm() {
  const { addressId } = useLocalSearchParams<{ addressId?: string }>();
  const { data: addresses, isPending, isError, error, refetch } = useAddresses();
  const { data: profile } = useMyProfileQuery();

  if (isPending || isError) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title={addressId ? "배송지 수정" : "배송지 추가"} />
        {isError ? (
          <QueryErrorView error={error} onRetry={() => refetch()} />
        ) : (
          <ActivityIndicator className="pt-20" color={colors.sub} />
        )}
      </SafeAreaView>
    );
  }

  return (
    <AddressFormBody
      editing={addresses.find((item) => item.id === addressId)}
      autoDefault={willBecomeDefault(addresses)}
      myCountry={profile?.countryCode}
    />
  );
}
