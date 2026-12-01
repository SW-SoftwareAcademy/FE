import { ScanFace } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { toUsdc } from "@/features/coproduction/lib/boardingEstimate";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { env } from "@/shared/lib/env";
import { colors } from "@/shared/theme/colors";

interface PasskeySheetProps {
  visible: boolean;
  title: string;
  amount: number;
  onClose: () => void;
  onApprove: () => void;
  // circle: 실제 지갑 안전결제 (Base Sepolia 테스트넷, PIN 승인)
  mode?: "passkey" | "circle";
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="text-[13px] text-sub">{label}</Text>
      <Text className="font-bold text-[13px]">{value}</Text>
    </View>
  );
}

export default function PasskeySheet({
  visible,
  title,
  amount,
  onClose,
  onApprove,
  mode = "passkey",
}: PasskeySheetProps) {
  const circle = mode === "circle";
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="items-center pt-2">
        <ScanFace size={56} color={colors.navy} strokeWidth={1.4} />
        <Text className="mt-4 font-bold text-[18px]">
          {circle ? "안전결제를 승인할까요?" : "Face ID로 결제를 승인할까요?"}
        </Text>
        <Text className="mt-1.5 text-[13px] text-sub">JOGAKBO · {title}</Text>
      </View>
      <View className="mt-5 gap-3 rounded-xl bg-tint px-5 py-4">
        <Row label="결제 금액" value={`${toUsdc(amount)} USDC`} />
        <Row label="원화 기준" value={formatWon(amount)} />
        {circle ? (
          <>
            {env.web3DemoAmountDivisor > 1 && (
              <Row
                label="시연 보관 금액"
                value={`${toUsdc(amount / env.web3DemoAmountDivisor)} USDC (1/${env.web3DemoAmountDivisor})`}
              />
            )}
            <Row label="보관" value="작가 발송 확인 전까지 안전결제" />
            <Row label="네트워크" value="Base Sepolia 테스트 · 실제 청구 없음" />
          </>
        ) : (
          <Row label="네트워크 수수료" value="₩0 · JOGAKBO 부담" />
        )}
      </View>
      <Pressable
        onPress={onApprove}
        className="mt-6 h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
      >
        <Text className="font-bold text-[16px] text-white">
          {circle ? "지갑 PIN으로 승인" : "Face ID로 승인"}
        </Text>
      </Pressable>
      <Pressable onPress={onClose} className="items-center py-4">
        <Text className="text-[14px] text-sub">취소</Text>
      </Pressable>
    </BottomSheet>
  );
}
