import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type AddressFormValues, addressSchema } from "@/features/address/schema";
import { useAddressStore } from "@/features/address/store/addressStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Chip from "@/shared/components/ui/Chip";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import FormField, { inputClassName } from "@/shared/components/ui/FormField";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { fonts } from "@/shared/theme/colors";

const PLACEHOLDER = "#A29A83";
const COUNTRIES: AddressFormValues["country"][] = ["JP", "US", "PH"];
const inputStyle = { fontFamily: fonts.regular };

type TextKey = "label" | "receiver" | "phone" | "address" | "detail";

const TEXT_FIELDS: { name: TextKey; label: string; placeholder: string }[] = [
  { name: "label", label: "배송지 이름", placeholder: "부모님 댁" },
  { name: "receiver", label: "받는 분", placeholder: "나루터지기" },
  { name: "phone", label: "연락처", placeholder: "+81 90-1234-5678" },
];

export default function AddressForm() {
  const { addressId } = useLocalSearchParams<{ addressId?: string }>();
  const { addresses, defaultId, save, remove } = useAddressStore();
  const editing = addresses.find((item) => item.id === addressId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const showToast = useToastStore((state) => state.show);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: editing
      ? { ...editing, makeDefault: editing.id === defaultId }
      : {
          label: "",
          receiver: "",
          phone: "",
          country: MY_COUNTRY === "ALL" ? "JP" : MY_COUNTRY,
          address: "",
          detail: "",
          makeDefault: addresses.length === 0,
        },
    mode: "onTouched",
  });

  const submit = handleSubmit(({ makeDefault, ...values }) => {
    save(values, makeDefault, editing?.id);
    showToast(editing ? "배송지를 수정했어요" : "배송지를 추가했어요");
    router.back();
  });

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
            placeholder={placeholder}
            placeholderTextColor={PLACEHOLDER}
            keyboardType={name === "phone" ? "phone-pad" : "default"}
            className={inputClassName(error?.message)}
            style={inputStyle}
          />
        </FormField>
      )}
    />
  );

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader
        title={editing ? "배송지 수정" : "배송지 추가"}
        right={
          editing ? (
            <Pressable onPress={() => setConfirmDelete(true)} hitSlop={8}>
              <Text className="font-medium text-[13px] text-terra">삭제</Text>
            </Pressable>
          ) : undefined
        }
      />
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
                className="flex-row items-center gap-2 self-start py-1"
                accessibilityRole="checkbox"
                accessibilityState={{ checked: value }}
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
            disabled={!isValid}
            className={`h-[52px] items-center justify-center rounded-xl ${
              isValid ? "bg-navy" : "bg-[#E5E5E5]"
            }`}
          >
            <Text className={`font-bold text-[16px] ${isValid ? "text-white" : "text-ink"}`}>
              저장
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
      <ConfirmDialog
        visible={confirmDelete}
        title="이 배송지를 삭제할까요?"
        description={editing ? `${editing.label} · ${editing.address}` : undefined}
        confirmLabel="삭제하기"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (editing) remove(editing.id);
          setConfirmDelete(false);
          showToast("배송지를 삭제했어요");
          router.back();
        }}
      />
    </SafeAreaView>
  );
}
