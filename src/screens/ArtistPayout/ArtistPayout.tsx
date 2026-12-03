import { Check, Copy } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  canOpenIdentityWindow,
  useCompleteIdentity,
  useIdentityStatus,
  useStartIdentity,
} from "@/features/artistAccount/hooks/useIdentityVerification";
import {
  usePayoutAccount,
  useSavePayoutAccount,
} from "@/features/artistAccount/hooks/useSettlements";
import type { PayoutAccounts } from "@/features/artistAccount/types";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import { useCircleWalletQuery } from "@/features/web3/hooks/useCircleWallet";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { invalidateApi } from "@/shared/api/queryClient";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import { FormInput } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import { copyText } from "@/shared/lib/copyText";
import { isWeb3Enabled } from "@/shared/lib/env";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface BankDraft {
  name: string;
  accountNumber: string;
  holder: string;
}

// 계좌번호는 숫자 8~20자리 (원문은 암호화 저장, 다시 받을 수 없다)
const ACCOUNT_NUMBER = /^\d{8,20}$/;

// 본인인증 이름 (예금주 비교용 · 서버가 일치 여부를 판정하지 않는다)
function IdentitySection() {
  const t = useT();
  const { view, isError, refetch } = useIdentityStatus();
  const start = useStartIdentity();
  const complete = useCompleteIdentity();
  const busy = start.isPending || complete.isPending;

  if (view.kind === "loading") {
    return isError ? (
      <Text className="mt-3 text-[12px] text-sub" onPress={() => refetch()}>
        본인인증 상태를 불러오지 못했어요 · 눌러서 다시 시도
      </Text>
    ) : null;
  }

  return (
    <View className="mt-3 rounded-xl bg-card px-4 py-3">
      {view.kind === "verified" ? (
        <>
          <Text className="font-bold text-[14px]">
            {t("본인인증 이름: {{name}}", { name: view.name })}
          </Text>
          <Text className="mt-1 text-[12px] text-sub">
            {view.dateLabel
              ? t("예금주와 같은지 확인해 주세요 · {{date}} 인증", { date: view.dateLabel })
              : "예금주와 같은지 확인해 주세요"}
          </Text>
        </>
      ) : (
        <>
          <Text className="font-bold text-[14px]">본인인증</Text>
          <Text className="mt-1 text-[12px] text-sub">
            {view.kind === "unavailable"
              ? "본인인증을 준비하고 있어요"
              : view.kind === "pending"
                ? "본인인증 결과를 아직 확인하지 못했어요 · 이어서 확인하거나 다시 인증해 주세요"
                : "예금주와 비교할 이름을 본인인증으로 확인해요 · 테스트 인증"}
          </Text>
          {!canOpenIdentityWindow && view.kind !== "unavailable" && (
            <Text className="mt-1 text-[12px] text-terra">본인인증은 앱에서 진행해 주세요</Text>
          )}
          <View className="mt-3 gap-2">
            {view.kind === "pending" && (
              <Button
                label={complete.isPending ? "확인하고 있어요" : "인증 결과 확인하기"}
                disabled={busy}
                onPress={() => complete.run(view.pendingId)}
              />
            )}
            <Button
              label={
                view.kind === "unavailable"
                  ? "준비 중"
                  : start.isPending
                    ? "준비하고 있어요"
                    : view.kind === "pending"
                      ? "다시 인증하기"
                      : "본인인증 하기"
              }
              variant={view.kind === "pending" ? "outline" : "filled"}
              disabled={view.kind === "unavailable" || busy || !canOpenIdentityWindow}
              onPress={start.run}
            />
          </View>
        </>
      )}
    </View>
  );
}

// 작가 USDC 지갑: 구매자 안전결제의 받는 지갑이라 작가도 한 번 지갑을 열어야 한다.
// 팬 지갑과 같은 흐름(PIN 지갑 로그인 → 지갑 만들기 → 내 지갑 조회)을 그대로 쓴다
function PayoutWallet({ serverAddress }: { serverAddress?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const showToast = useToastStore((state) => state.show);
  const circleWallet = useCircleWalletQuery().data;
  const address = circleWallet?.address ?? serverAddress;

  const onCopy = async () => {
    if (!address) return;
    const outcome = await copyText(address);
    if (outcome === "copied") showToast("주소를 복사했어요");
    else if (outcome === "failed") showToast("복사하지 못했어요");
  };

  return (
    <View className="mt-3 rounded-2xl bg-tint px-[18px] py-5">
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-[16px]">USDC 지갑</Text>
        {address && <Check size={18} color={colors.navy} />}
      </View>
      <Text className="mt-1 text-[13px] text-sub">
        {"USDC 결제분은 출항할 때 에스크로에서\n자동으로 보내요 · 테스트넷"}
      </Text>
      {address ? (
        <Pressable
          onPress={onCopy}
          className="mt-3 flex-row items-center gap-2"
          accessibilityRole="button"
          accessibilityLabel={t("지갑 주소 복사")}
        >
          <Text className="flex-1 text-[14px]" numberOfLines={1} ellipsizeMode="middle">
            {address}
          </Text>
          <Copy size={16} color={colors.sub} />
        </Pressable>
      ) : (
        <Text className="mt-3 text-[14px]">아직 연결된 지갑이 없어요</Text>
      )}
      {isWeb3Enabled && !circleWallet && (
        <>
          <Text className="mt-2 text-[12px] text-sub">
            지갑을 한 번 열어 두어야 구매자가 USDC로 결제할 수 있어요
          </Text>
          <Button
            label={serverAddress ? "지갑 다시 열기" : "PIN으로 지갑 열기"}
            variant="outline"
            className="mt-3"
            onPress={() => setOpen(true)}
          />
          <WalletCreateSheet
            visible={open}
            onClose={() => setOpen(false)}
            description="구매자 USDC 결제를 정산받을 지갑이에요"
            doneMessage="정산받을 USDC 지갑을 열었어요"
            onCreated={() => invalidateApi("/api/v1/artists/me/payout-account")}
          />
        </>
      )}
    </View>
  );
}

function PayoutForm({ payout }: { payout: PayoutAccounts }) {
  const t = useT();
  const save = useSavePayoutAccount();
  const showToast = useToastStore((state) => state.show);
  const [draft, setDraft] = useState<BankDraft>({
    name: payout.bank?.name ?? "",
    accountNumber: "",
    holder: payout.bank?.holder ?? "",
  });

  const setBank = (patch: Partial<BankDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  // 은행명·예금주는 30자까지 (서버 검증과 같음)
  const valid =
    draft.name.trim().length > 0 &&
    draft.name.trim().length <= 30 &&
    ACCOUNT_NUMBER.test(draft.accountNumber) &&
    draft.holder.trim().length > 0 &&
    draft.holder.trim().length <= 30;

  const submit = async () => {
    if (!valid || save.isPending) return;
    try {
      await save.mutateAsync({
        data: {
          bankName: draft.name.trim(),
          accountNumber: draft.accountNumber,
          holderName: draft.holder.trim(),
          expectedVersion: payout.version,
        },
      });
      showToast("정산 받을 곳을 저장했어요");
      goBack();
    } catch (error) {
      showToast(getApiErrorMessage(error, "정산 받을 곳을 저장하지 못했어요"));
    }
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mt-3 rounded-2xl bg-tint px-[18px] py-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-[16px]">은행 계좌</Text>
            {payout.bank && <Check size={18} color={colors.navy} />}
          </View>
          <Text className="mt-1 text-[13px] text-sub">
            카드 결제분을 발송 완료 뒤 JOGAKBO가 확인하고 보내요
          </Text>
          {payout.bank && (
            <Text className="mt-2 text-[13px]">
              {t("지금 등록된 계좌 · {{name}} {{masked}}", {
                name: payout.bank.name,
                masked: payout.bank.masked,
              })}
            </Text>
          )}
          <View className="mt-3 gap-2">
            <FormInput
              value={draft.name}
              onChangeText={(name) => setBank({ name })}
              placeholder="은행"
              accessibilityLabel={t("은행")}
            />
            <FormInput
              value={draft.accountNumber}
              onChangeText={(value) => setBank({ accountNumber: value.replace(/\D/g, "") })}
              placeholder="계좌번호 (숫자만)"
              numeric
              accessibilityLabel={t("계좌번호")}
            />
            <FormInput
              value={draft.holder}
              onChangeText={(holder) => setBank({ holder })}
              placeholder="예금주"
              accessibilityLabel={t("예금주")}
            />
          </View>
          <IdentitySection />
        </View>

        <PayoutWallet serverAddress={payout.wallet?.address} />
      </ScrollView>
      <View className="px-5 pb-3 pt-2">
        <Button
          label={save.isPending ? "저장 중…" : "저장"}
          disabled={!valid || save.isPending}
          onPress={submit}
        />
      </View>
    </>
  );
}

export default function ArtistPayout() {
  const { data: payout, isError, error } = usePayoutAccount();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="정산 받을 곳" />
      {payout ? (
        <PayoutForm payout={payout} />
      ) : isError ? (
        <Text className="mt-16 text-center text-[14px] text-sub">
          {getApiErrorMessage(error, "정산 받을 곳을 불러오지 못했어요")}
        </Text>
      ) : null}
    </SafeAreaView>
  );
}
