import { ScanFace } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { toUsdc } from "@/features/coproduction/lib/boardingEstimate";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

interface PasskeySheetProps {
  visible: boolean;
  title: string;
  amount: number;
  onClose: () => void;
  onApprove: () => void;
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
}: PasskeySheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="items-center pt-2">
        <ScanFace size={56} color={colors.navy} strokeWidth={1.4} />
        <Text className="mt-4 font-bold text-[18px]">Face ID로 결제를 승인할까요?</Text>
        <Text className="mt-1.5 text-[13px] text-sub">JOGAKBO · {title}</Text>
      </View>
      <View className="mt-5 gap-3 rounded-xl bg-tint px-5 py-4">
        <Row label="결제 금액" value={`${toUsdc(amount)} USDC`} />
        <Row label="원화 기준" value={formatWon(amount)} />
        <Row label="네트워크 수수료" value="₩0 · JOGAKBO 부담" />
      </View>
      <Pressable
        onPress={onApprove}
        className="mt-6 h-[52px] items-center justify-center rounded-[10px] bg-navy"
      >
        <Text className="font-bold text-[16px] text-white">Face ID로 승인</Text>
      </Pressable>
      <Pressable onPress={onClose} className="items-center py-4">
        <Text className="text-[14px] text-sub">취소</Text>
      </Pressable>
    </BottomSheet>
  );
}
