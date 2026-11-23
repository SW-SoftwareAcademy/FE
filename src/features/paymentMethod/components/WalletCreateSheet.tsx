import { ScanFace } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import { useWalletStore } from "@/features/wallet/store/walletStore";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const PASSKEY_DELAY = 1200;

const STEPS = [
  { title: "패스키로 만들어요", description: "Face ID나 지문으로 바로 만들 수 있어요" },
  { title: "시드 문구가 없어요", description: "따로 적어 두거나 외울 필요가 없어요" },
  { title: "테스트 네트워크 지갑이에요", description: "지금은 시험용 네트워크에서 동작해요" },
];

interface WalletCreateSheetProps {
  visible: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export default function WalletCreateSheet({ visible, onClose, onCreated }: WalletCreateSheetProps) {
  const [creating, setCreating] = useState(false);
  const createWallet = usePaymentMethodStore((state) => state.createWallet);

  const create = () => {
    setCreating(true);
    setTimeout(() => {
      createWallet();
      useWalletStore.getState().reset();
      setCreating(false);
      onClose();
      useToastStore.getState().show("USDC 지갑을 만들었어요");
      onCreated?.();
    }, PASSKEY_DELAY);
  };

  if (creating) {
    return (
      <BottomSheet visible={visible} onClose={() => undefined}>
        <View className="items-center pb-8 pt-4">
          <ScanFace size={56} color={colors.navy} strokeWidth={1.4} />
          <Text className="mt-4 font-bold text-[18px]">기기에서 본인 확인 중이에요</Text>
          <Text className="mt-1.5 text-[13px] text-sub">Face ID나 지문으로 승인해 주세요</Text>
          <ActivityIndicator className="mt-6" color={colors.navy} />
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">USDC 지갑 만들기</Text>
      <Text className="mt-1.5 text-[13px] text-sub">
        지갑이 있으면 공동제작을 USDC로 바로 결제할 수 있어요
      </Text>
      <View className="mt-6 gap-5">
        {STEPS.map((step, index) => (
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
        className="mt-8 h-[52px] items-center justify-center rounded-[10px] bg-navy"
      >
        <Text className="font-bold text-[15px] text-white">패스키로 지갑 만들기</Text>
      </Pressable>
      <Pressable onPress={onClose} className="items-center py-4">
        <Text className="font-medium text-[13px] text-sub">나중에 하기</Text>
      </Pressable>
    </BottomSheet>
  );
}
