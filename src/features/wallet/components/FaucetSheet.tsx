// 실제 지갑(테스트넷) 충전: 카드 충전 대신 Circle faucet 에서 무료 테스트 USDC 를 받도록 안내한다
// 기존 ChargeSheet 와 같은 BottomSheet · 버튼 모양을 쓴다
import { Linking, View } from "react-native";
import { useCircleWalletQuery } from "@/features/web3/hooks/useCircleWallet";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { copyText } from "@/shared/lib/copyText";
import { useToastStore } from "@/shared/stores/toastStore";

const FAUCET_URL = "https://faucet.circle.com";

// 0x1234…abcd
const shortAddress = (address: string) =>
  address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address;

interface FaucetSheetProps {
  visible: boolean;
  onClose: () => void;
}

export default function FaucetSheet({ visible, onClose }: FaucetSheetProps) {
  const address = useCircleWalletQuery().data?.address;
  const toast = (message: string) => useToastStore.getState().show(message);

  const onCopy = async () => {
    if (!address) return;
    const outcome = await copyText(address);
    if (outcome === "copied") toast("지갑 주소를 복사했어요");
    else if (outcome === "failed") toast("복사하지 못했어요");
  };

  const onOpen = () => {
    Linking.openURL(FAUCET_URL).catch(() => toast("faucet 을 열지 못했어요"));
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">테스트 USDC 받기</Text>
      <Text className="mt-1.5 text-[13px] leading-[19px]">
        Base Sepolia 네트워크 · USDC 를 골라 주소를 붙여 넣으면 받을 수 있어요
      </Text>
      <View className="mt-4 h-[53px] flex-row items-center justify-between rounded-[14px] border border-line bg-card px-[15px]">
        <Text className="text-[13px] text-sub">내 지갑 주소</Text>
        <Text className="font-medium text-[14px]">
          {address ? shortAddress(address) : "지갑을 확인하고 있어요"}
        </Text>
      </View>
      <View className="mt-3 flex-row gap-2">
        <Button
          label="주소 복사"
          variant="outline"
          className="flex-1"
          disabled={!address}
          onPress={onCopy}
        />
        <Button label="faucet 열기" className="flex-1" onPress={onOpen} />
      </View>
      <Text className="mt-3 text-[12px] text-sub">받은 뒤 이 화면을 다시 열면 잔액이 바뀌어요</Text>
    </BottomSheet>
  );
}
