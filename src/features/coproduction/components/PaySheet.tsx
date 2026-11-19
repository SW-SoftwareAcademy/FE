import { Check, CreditCard, Wallet } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { PAYMENT_METHODS } from "@/features/coproduction/api/paymentMethodMock";
import { toApproxUsd } from "@/features/coproduction/lib/boardingEstimate";
import type { PaymentMethod, PaymentMethodId } from "@/features/coproduction/types";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { colors } from "@/shared/theme/colors";

interface PaySheetProps {
  visible: boolean;
  amount: number;
  registeredIds: PaymentMethodId[];
  defaultMethodId?: PaymentMethodId;
  failedMethodId?: PaymentMethodId;
  onClose: () => void;
  onPay: (methodId: PaymentMethodId) => void;
  onCreate: (kind: PaymentMethod["kind"]) => void;
}

const EMPTY_COPY: Record<
  PaymentMethod["kind"],
  { title: string; question: string; action: string }
> = {
  card: {
    title: "아직 등록된 카드가 없어요",
    question: "카드를 등록할까요?",
    action: "카드 등록하기",
  },
  usdc: {
    title: "아직 만든 지갑이 없어요",
    question: "USDC 지갑을 만들까요?",
    action: "지갑 만들기",
  },
};

function MethodIcon({ kind }: { kind: PaymentMethod["kind"] }) {
  return kind === "card" ? (
    <CreditCard size={20} color={colors.navy} />
  ) : (
    <Wallet size={20} color={colors.navy} />
  );
}

function EmptyMethodRow({ kind, onCreate }: { kind: PaymentMethod["kind"]; onCreate: () => void }) {
  const copy = EMPTY_COPY[kind];

  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-dashed border-line px-4 py-4">
      <MethodIcon kind={kind} />
      <View className="flex-1">
        <Text className="font-bold text-[15px]">{copy.title}</Text>
        <Text className="mt-1 text-[12px] text-sub">{copy.question}</Text>
      </View>
      <Pressable
        onPress={onCreate}
        className="h-9 items-center justify-center rounded-full border border-navy px-3.5"
      >
        <Text className="font-bold text-[12px] text-navy">{copy.action}</Text>
      </Pressable>
    </View>
  );
}

function MethodRow({
  method,
  selected,
  failed,
  onSelect,
}: {
  method: PaymentMethod;
  selected: boolean;
  failed: boolean;
  onSelect: () => void;
}) {
  return (
    <Pressable
      onPress={onSelect}
      className={`flex-row items-center gap-3 rounded-xl border px-4 py-4 ${
        selected ? "border-navy bg-tint" : "border-line"
      }`}
      accessibilityState={{ selected }}
    >
      <MethodIcon kind={method.kind} />
      <View className="flex-1">
        <Text className="font-bold text-[15px]">{method.label}</Text>
        <Text className={`mt-1 text-[12px] ${failed ? "text-terra" : "text-sub"}`}>
          {failed
            ? "결제가 안 된 카드예요 · 다른 수단을 골라 주세요"
            : method.kind === "card"
              ? "등록한 카드로 바로 결제돼요"
              : `잔액 ${method.balanceLabel} · 패스키로 승인해요`}
        </Text>
      </View>
      {selected && <Check size={18} color={colors.navy} />}
    </Pressable>
  );
}

export default function PaySheet({
  visible,
  amount,
  registeredIds,
  defaultMethodId,
  failedMethodId,
  onClose,
  onPay,
  onCreate,
}: PaySheetProps) {
  const available = PAYMENT_METHODS.filter((method) => registeredIds.includes(method.id));
  const usable = available.filter((method) => method.id !== failedMethodId);
  const initialId =
    usable.find((method) => method.id === defaultMethodId)?.id ?? usable[0]?.id ?? available[0]?.id;
  const [selectedId, setSelectedId] = useState<PaymentMethodId | undefined>(initialId);
  const selected = available.find((method) => method.id === selectedId);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">결제 수단</Text>
      <View className="mt-5 gap-2">
        {PAYMENT_METHODS.map((method) =>
          registeredIds.includes(method.id) ? (
            <MethodRow
              key={method.id}
              method={method}
              selected={method.id === selectedId}
              failed={method.id === failedMethodId}
              onSelect={() => setSelectedId(method.id)}
            />
          ) : (
            <EmptyMethodRow
              key={method.id}
              kind={method.kind}
              onCreate={() => onCreate(method.kind)}
            />
          ),
        )}
      </View>
      <Text className="mt-3 text-[12px] text-sub">USDC는 미국·일본·필리핀에서만 쓸 수 있어요</Text>
      <View className="mt-5 flex-row items-center justify-between rounded-xl bg-tint px-4 py-3.5">
        <Text className="font-bold text-[15px]">결제 금액</Text>
        <View className="items-end">
          <Text className="font-bold text-[18px]">{formatWon(amount)}</Text>
          <Text className="text-[12px] text-sub">{toApproxUsd(amount)}</Text>
        </View>
      </View>
      <Pressable
        onPress={() => selected && onPay(selected.id)}
        disabled={!selected}
        className={`mt-5 h-[52px] items-center justify-center rounded-[10px] ${
          selected ? "bg-navy" : "bg-[#E5E5E5]"
        }`}
      >
        <Text className={`font-bold text-[16px] ${selected ? "text-white" : "text-sub"}`}>
          {selected ? `${formatWon(amount)} 결제하기` : "결제 수단을 먼저 등록해 주세요"}
        </Text>
      </Pressable>
    </BottomSheet>
  );
}
