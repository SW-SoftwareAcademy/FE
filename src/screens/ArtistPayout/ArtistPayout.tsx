import { Check } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useArtistAccountStore } from "@/features/artistAccount/store/artistAccountStore";
import type { PayoutAccounts } from "@/features/artistAccount/types";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import { FormInput } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

export default function ArtistPayout() {
  const payout = useArtistAccountStore((state) => state.payout);
  const savePayout = useArtistAccountStore((state) => state.savePayout);
  const showToast = useToastStore((state) => state.show);
  const [draft, setDraft] = useState<PayoutAccounts>(payout);

  const setBank = (patch: Partial<PayoutAccounts["bank"]>) =>
    setDraft((prev) => ({ ...prev, bank: { ...prev.bank, ...patch } }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(payout);
  const valid =
    draft.bank.name.trim().length > 0 &&
    /^\d{4}$/.test(draft.bank.last4) &&
    draft.bank.holder.trim().length > 0 &&
    draft.wallet.address.trim().length > 0;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="정산 받을 곳" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mt-3 rounded-2xl bg-tint px-[18px] py-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-[16px]">은행 계좌</Text>
            <Check size={18} color={colors.navy} />
          </View>
          <Text className="mt-1 text-[13px] text-sub">
            카드 결제분을 발송 완료 뒤 JOGAKBO가 확인하고 보내요
          </Text>
          <View className="mt-3 gap-2">
            <FormInput
              value={draft.bank.name}
              onChangeText={(name) => setBank({ name })}
              placeholder="은행"
              accessibilityLabel="은행"
            />
            <View className="flex-row gap-2">
              <FormInput
                value={draft.bank.last4}
                onChangeText={(value) => setBank({ last4: value.replace(/\D/g, "").slice(0, 4) })}
                placeholder="계좌 끝 4자리"
                numeric
                className="flex-1"
                accessibilityLabel="계좌 끝 4자리"
              />
              <FormInput
                value={draft.bank.holder}
                onChangeText={(holder) => setBank({ holder })}
                placeholder="예금주"
                className="flex-1"
                accessibilityLabel="예금주"
              />
            </View>
          </View>
        </View>

        <View className="mt-3 rounded-2xl bg-tint px-[18px] py-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-[16px]">USDC 지갑</Text>
            <Check size={18} color={colors.navy} />
          </View>
          <Text className="mt-1 text-[13px] text-sub">
            {"USDC 결제분은 출항할 때 에스크로에서\n자동으로 보내요 · 테스트넷"}
          </Text>
          <FormInput
            value={draft.wallet.address}
            onChangeText={(address) => setDraft((prev) => ({ ...prev, wallet: { address } }))}
            placeholder="지갑 주소"
            className="mt-3"
            accessibilityLabel="지갑 주소"
          />
        </View>
        <Text className="mt-3 text-[12px] text-sub">예금주와 작가 인증 이름이 같아야 해요</Text>
      </ScrollView>
      <View className="px-5 pb-3 pt-2">
        <Button
          label="저장"
          disabled={!dirty || !valid}
          onPress={() => {
            savePayout(draft);
            showToast("정산 받을 곳을 저장했어요");
            goBack();
          }}
        />
      </View>
    </SafeAreaView>
  );
}
