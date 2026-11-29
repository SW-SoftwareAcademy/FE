import { ArrowDown, ArrowUp } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { TX_LABEL, TX_STATUS } from "@/features/wallet/constants";
import { formatSignedUsdc } from "@/features/wallet/lib/walletFormat";
import type { WalletTx } from "@/features/wallet/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

const INCOME_COLOR = "#B8862B";
const INCOME_BG = "#E3EDE8";
const OUTGO_BG = "#EEF0F7";
const INCOME_TEXT = "#484130";

interface WalletTxRowProps {
  tx: WalletTx;
  onPress?: () => void;
}

export default function WalletTxRow({ tx, onPress }: WalletTxRowProps) {
  const income = tx.amount > 0;
  const Arrow = income ? ArrowDown : ArrowUp;

  return (
    <Pressable onPress={onPress} disabled={!onPress} className="flex-row items-center gap-2.5 py-2">
      <View
        className="h-9 w-9 items-center justify-center rounded-full"
        style={{ backgroundColor: income ? INCOME_BG : OUTGO_BG }}
      >
        <Arrow size={16} color={income ? INCOME_COLOR : colors.navy} />
      </View>
      <View className="flex-1">
        <Text className="font-bold text-[15px]" numberOfLines={1}>
          {TX_LABEL[tx.kind]} · {tx.title}
        </Text>
        <Text className="mt-0.5 text-[12px] text-sub" numberOfLines={1}>
          {tx.caption}
        </Text>
      </View>
      <View className="items-end">
        <Text
          className="font-bold text-[15px]"
          style={{ color: income ? INCOME_TEXT : colors.ink }}
        >
          {formatSignedUsdc(tx.amount)}
        </Text>
        <Text className="mt-0.5 font-medium text-[12px] text-sub">
          {tx.status === "pending"
            ? "처리 중"
            : tx.status === "failed"
              ? "실패"
              : TX_STATUS[tx.kind]}
        </Text>
      </View>
    </Pressable>
  );
}
