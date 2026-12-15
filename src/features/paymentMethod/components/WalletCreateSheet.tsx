import { ScanFace } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import { useWalletStore } from "@/features/wallet/store/walletStore";
import { useConnectCircleWallet } from "@/features/web3/hooks/useCircleWallet";
import { isCanceled, web3ErrorMessage } from "@/features/web3/lib/web3ErrorMessage";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { isWeb3Enabled } from "@/shared/lib/env";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const PASSKEY_DELAY = 1200;

const MOCK_STEPS = [
  { title: "패스키로 만들어요", description: "Face ID나 지문으로 바로 만들 수 있어요" },
  { title: "시드 문구가 없어요", description: "따로 적어 두거나 외울 필요가 없어요" },
  { title: "테스트 네트워크 지갑이에요", description: "지금은 시험용 네트워크에서 동작해요" },
];

// 실제 지갑(Circle): 조각보 로그인으로 바로 연결 → 처음이면 PIN 설정 → 지갑 생성
const CIRCLE_STEPS = [
  { title: "PIN 6자리로 지켜요", description: "결제를 승인할 때 PIN을 입력해요" },
  { title: "시드 문구가 없어요", description: "따로 적어 두거나 외울 필요가 없어요" },
  { title: "테스트 네트워크 지갑이에요", description: "Base Sepolia 테스트 USDC · 실제 청구 없음" },
];

interface WalletCreateSheetProps {
  visible: boolean;
  onClose: () => void;
  onCreated?: () => void;
  // 작가 정산용처럼 결제가 아닌 목적으로 열 때 안내 문구 · 완료 토스트를 바꾼다
  description?: string;
  doneMessage?: string;
}

export default function WalletCreateSheet({
  visible,
  onClose,
  onCreated,
  description = "지갑이 있으면 공동제작을 USDC로 바로 결제할 수 있어요",
  doneMessage = "USDC 지갑을 만들었어요",
}: WalletCreateSheetProps) {
  const [creating, setCreating] = useState(false);
  // PIN 설정이 끝나고 Circle 이 지갑을 만드는 중인지 (몇 초 걸린다)
  const [provisioning, setProvisioning] = useState(false);
  const createWallet = usePaymentMethodStore((state) => state.createWallet);
  const connect = useConnectCircleWallet();
  const steps = isWeb3Enabled ? CIRCLE_STEPS : MOCK_STEPS;

  const finish = () => {
    setCreating(false);
    setProvisioning(false);
    onClose();
    useToastStore.getState().show(doneMessage);
    onCreated?.();
  };

  const create = () => {
    setCreating(true);
    if (isWeb3Enabled) {
      connect.mutate(
        { onCreating: () => setProvisioning(true) },
        {
          onSuccess: finish,
          onError: (error) => {
            setCreating(false);
            setProvisioning(false);
            if (isCanceled(error)) return;
            useToastStore.getState().show(web3ErrorMessage(error, "지갑을 만들지 못했어요"));
          },
        },
      );
      return;
    }
    setTimeout(() => {
      createWallet();
      useWalletStore.getState().reset();
      finish();
    }, PASSKEY_DELAY);
  };

  if (creating) {
    return (
      <BottomSheet visible={visible} onClose={() => undefined}>
        <View className="items-center pb-8 pt-4">
          <ScanFace size={56} color={colors.navy} strokeWidth={1.4} />
          <Text className="mt-4 font-bold text-[18px]">
            {!isWeb3Enabled
              ? "기기에서 본인 확인 중이에요"
              : provisioning
                ? "지갑을 만들고 있어요"
                : "지갑을 연결하고 있어요"}
          </Text>
          <Text className="mt-1.5 text-[13px] text-sub">
            {!isWeb3Enabled
              ? "Face ID나 지문으로 승인해 주세요"
              : provisioning
                ? "잠시만 기다려 주세요 · 몇 초 걸려요"
                : "처음이면 PIN 6자리를 정해 주세요"}
          </Text>
          <ActivityIndicator className="mt-6" color={colors.navy} />
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">USDC 지갑 만들기</Text>
      <Text className="mt-1.5 text-[13px] text-sub">{description}</Text>
      <View className="mt-6 gap-5">
        {steps.map((step, index) => (
          <View key={step.title} className="flex-row gap-3">
            <View className="h-6 w-6 items-center justify-center rounded-full bg-card">
              <Text className="font-bold text-[12px] text-navy">{index + 1}</Text>
            </View>
            <View className="flex-1">
              <Text className="font-bold text-[15px]">{step.title}</Text>
              <Text className="mt-0.5 text-[12px]">{step.description}</Text>
            </View>
          </View>
        ))}
      </View>
      <Pressable
        onPress={create}
        className="mt-8 h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
      >
        <Text className="font-bold text-[15px] text-white">
          {isWeb3Enabled ? "PIN으로 지갑 만들기" : "패스키로 지갑 만들기"}
        </Text>
      </Pressable>
      <Pressable onPress={onClose} className="items-center py-4">
        <Text className="font-medium text-[13px] text-sub">나중에 하기</Text>
      </Pressable>
    </BottomSheet>
  );
}
