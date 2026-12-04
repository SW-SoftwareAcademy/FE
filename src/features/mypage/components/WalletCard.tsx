import { ChevronRight } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { usdcToWon } from "@/features/coproduction/lib/boardingEstimate";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { formatWon } from "@/shared/lib/currency";

const SUB_TEXT = "#C8CDE3";

interface WalletCardProps {
  balance?: number;
  // 지갑 연결 · 잔액 확인 중
  loading?: boolean;
  onPress: () => void;
}

export default function WalletCard({ balance, loading = false, onPress }: WalletCardProps) {
  const t = useT();
  if (loading && balance === undefined) {
    return (
      <Pressable
        onPress={onPress}
        className="flex-row items-center rounded-[14px] bg-navy px-4 py-4 active:bg-navy-pressed"
      >
        <View className="flex-1">
          <Text className="font-medium text-[12px]" style={{ color: SUB_TEXT }}>
            내 지갑 · USDC
          </Text>
          <Text className="mt-1.5 font-bold text-[17px] text-white">지갑을 확인하고 있어요</Text>
        </View>
      </Pressable>
    );
  }
  if (balance === undefined) {
    return (
      <Pressable
        onPress={onPress}
        className="flex-row items-center rounded-[14px] bg-navy px-4 py-4 active:bg-navy-pressed"
      >
        <View className="flex-1">
          <Text className="font-medium text-[12px]" style={{ color: SUB_TEXT }}>
            내 지갑 · USDC
          </Text>
          <Text className="mt-1.5 font-bold text-[17px] text-white">아직 지갑이 없어요</Text>
          <Text className="mt-1 text-[12px]" style={{ color: SUB_TEXT }}>
            지갑을 만들면 USDC로 바로 결제할 수 있어요
          </Text>
        </View>
        <View className="flex-row items-center gap-0.5">
          <Text className="font-bold text-[13px] text-white">지갑 만들기</Text>
          <ChevronRight size={14} color="#FFFFFF" />
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center rounded-[14px] bg-navy px-4 py-4 active:bg-navy-pressed"
    >
      <View className="flex-1">
        <Text className="font-medium text-[12px]" style={{ color: SUB_TEXT }}>
          내 지갑 · USDC
        </Text>
        <Text className="mt-1 font-bold text-[22px] text-white">{balance.toFixed(2)} USDC</Text>
        <Text className="mt-1 text-[12px]" style={{ color: SUB_TEXT }}>
          ≈ ${balance.toFixed(2)} · {t("약 {{text}}", { text: formatWon(usdcToWon(balance)) })}
        </Text>
      </View>
      <View className="flex-row items-center gap-0.5">
        <Text className="font-bold text-[13px] text-white">지갑 보기</Text>
        <ChevronRight size={14} color="#FFFFFF" />
      </View>
    </Pressable>
  );
}
