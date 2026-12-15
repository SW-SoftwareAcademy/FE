import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toServerId, useTicketPayment } from "@/features/ticket/hooks/useTicketQuery";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { useSubmitRefundAccount } from "@/shared/api/generated/boat-ticket/boat-ticket";
import type { TicketRefund } from "@/shared/api/generated/model";
import { invalidateApi } from "@/shared/api/queryClient";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import { FormInput } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { formatWon } from "@/shared/lib/currency";
import { formatPriceDisplay } from "@/shared/lib/priceDisplay";
import { useToastStore } from "@/shared/stores/toastStore";

// 계좌번호는 숫자 8~20자리, 은행·예금주 30자 (서버 검증과 같음 · 원문은 암호화 저장)
const ACCOUNT_NUMBER = /^\d{8,20}$/;
const TEXT_MAX = 30;

function AccountForm({
  participationId,
  refund,
}: {
  participationId: number;
  refund: TicketRefund;
}) {
  const t = useT();
  const submit = useSubmitRefundAccount({
    mutation: { onSuccess: () => invalidateApi("/api/v1/participations") },
  });
  const [bank, setBank] = useState(refund.account?.bankName ?? "");
  const [accountNumber, setAccountNumber] = useState("");
  const [holder, setHolder] = useState(refund.account?.holderName ?? "");
  const valid =
    bank.trim().length > 0 &&
    bank.trim().length <= TEXT_MAX &&
    ACCOUNT_NUMBER.test(accountNumber) &&
    holder.trim().length > 0 &&
    holder.trim().length <= TEXT_MAX;

  const save = async () => {
    if (!valid || submit.isPending) return;
    try {
      await submit.mutateAsync({
        participationId,
        data: {
          bankName: bank.trim(),
          accountNumber,
          holderName: holder.trim(),
          expectedVersion: refund.version ?? 0,
        },
      });
      useToastStore.getState().show("환불 받을 계좌를 보냈어요 · 확인 후 보내드려요");
      goBack();
    } catch (error) {
      useToastStore.getState().show(getApiErrorMessage(error, "계좌를 보내지 못했어요"));
    }
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mt-3 rounded-2xl bg-tint px-[18px] py-5">
          <Text className="font-bold text-[16px]">환불 받을 계좌</Text>
          <Text className="mt-1 text-[13px] leading-[19px] text-sub">
            카드로 자동 환불하지 못해 계좌로 돌려드려요
            {refund.amount
              ? ` · ${formatPriceDisplay(refund.displayAmount) ?? formatWon(refund.amount)}`
              : ""}
          </Text>
          {refund.account?.accountMasked && (
            <Text className="mt-2 text-[13px]">
              {t("보낸 계좌 · {{bank}} {{account}}", {
                bank: refund.account.bankName,
                account: refund.account.accountMasked,
              })}
            </Text>
          )}
          <View className="mt-3 gap-2">
            <FormInput
              value={bank}
              onChangeText={setBank}
              placeholder="은행"
              accessibilityLabel={t("은행")}
            />
            <FormInput
              value={accountNumber}
              onChangeText={(value) => setAccountNumber(value.replace(/\D/g, ""))}
              placeholder="계좌번호 (숫자만)"
              numeric
              accessibilityLabel={t("계좌번호")}
            />
            <FormInput
              value={holder}
              onChangeText={setHolder}
              placeholder="예금주"
              accessibilityLabel={t("예금주")}
            />
          </View>
        </View>
        <Text className="mt-3 text-[12px] leading-[18px] text-sub">
          {
            "계좌번호는 안전하게 암호화해 보관하고 끝 4자리만 보여드려요.\n환불이 끝나기 전까지는 다시 보내서 고칠 수 있어요"
          }
        </Text>
      </ScrollView>
      <View className="px-5 pb-3 pt-2">
        <Button
          label={submit.isPending ? "보내는 중…" : refund.account ? "계좌 고치기" : "계좌 보내기"}
          disabled={!valid || submit.isPending}
          onPress={save}
        />
      </View>
    </>
  );
}

export default function RefundAccount() {
  const { ticketId } = useLocalSearchParams<{ ticketId: string }>();
  const participationId = toServerId(ticketId);
  const { data, isError, error } = useTicketPayment(ticketId);
  const refund = data?.refund;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="환불 계좌" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {participationId && refund?.accountInputAvailable ? (
          <AccountForm participationId={participationId} refund={refund} />
        ) : isError ? (
          <Text className="mt-16 text-center text-[14px] text-sub">
            {getApiErrorMessage(error, "환불 정보를 불러오지 못했어요")}
          </Text>
        ) : data ? (
          <Text className="mt-16 text-center text-[14px] text-sub">
            지금은 환불 계좌를 입력할 수 없어요
          </Text>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
