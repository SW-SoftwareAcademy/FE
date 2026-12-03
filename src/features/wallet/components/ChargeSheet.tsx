import { router } from "expo-router";
import { Check, ChevronRight, ScanFace } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import { usdcToWon } from "@/features/coproduction/lib/boardingEstimate";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import {
  CHARGE_FEE_RATE,
  CHARGE_MAX,
  CHARGE_MIN,
  CHARGE_PRESETS,
} from "@/features/wallet/constants";
import { formatUsd, formatUsdc } from "@/features/wallet/lib/walletFormat";
import { useWalletStore } from "@/features/wallet/store/walletStore";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { formatWon } from "@/shared/lib/currency";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

const PASSKEY_DELAY = 1200;

const roundCents = (value: number) => Math.round(value * 100) / 100;

interface ChargeSheetProps {
  visible: boolean;
  suggestedAmount?: number;
  onClose: () => void;
}

function AmountChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-full px-3.5 py-[7px] ${selected ? "bg-navy active:bg-navy-pressed" : "border border-line bg-card"}`}
    >
      <Text className={`text-[13px] ${selected ? "font-bold text-white" : "font-medium"}`}>
        {label}
      </Text>
    </Pressable>
  );
}

function SummaryRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className={`text-[13px] ${bold ? "font-bold" : "text-sub"}`}>{label}</Text>
      <Text className={`text-[13px] ${bold ? "font-bold" : "font-medium"}`}>{value}</Text>
    </View>
  );
}

export default function ChargeSheet({ visible, suggestedAmount, onClose }: ChargeSheetProps) {
  const t = useT();
  const initialPreset = suggestedAmount ?? 50;
  const isPreset = CHARGE_PRESETS.includes(initialPreset);
  const [preset, setPreset] = useState<number | null>(isPreset ? initialPreset : null);
  const [custom, setCustom] = useState(isPreset ? "" : String(initialPreset));
  const [view, setView] = useState<"form" | "cards" | "charging">("form");
  const [cardId, setCardId] = useState<string>();
  const { methods, defaultCardId } = usePaymentMethodStore();
  const record = useWalletStore((state) => state.record);
  const cards = methods.filter(({ kind }) => kind === "card");
  const card =
    cards.find(({ id }) => id === cardId) ??
    cards.find(({ id }) => id === defaultCardId) ??
    cards[0];
  const amount = preset ?? Number(custom);
  const amountError =
    preset === null && custom.length > 0 && (amount < CHARGE_MIN || amount > CHARGE_MAX)
      ? t("${{min}}부터 ${{max}}까지 충전할 수 있어요", { min: CHARGE_MIN, max: CHARGE_MAX })
      : undefined;
  const valid = amount >= CHARGE_MIN && amount <= CHARGE_MAX && card !== undefined;
  const fee = roundCents(amount * CHARGE_FEE_RATE);
  const total = roundCents(amount + fee);
  const cardName = card ? `${card.brand} •••• ${card.label.slice(-4)}` : "";
  const cardLabel = card ? `${card.brand && t(card.brand)} •••• ${card.label.slice(-4)}` : "";

  const charge = () => {
    setView("charging");
    setTimeout(() => {
      record({ kind: "charge", title: cardName, caption: "카드로 충전", amount });
      setView("form");
      onClose();
      useToastStore.getState().show(t("{{amount}}를 충전했어요", { amount: formatUsdc(amount) }));
    }, PASSKEY_DELAY);
  };

  if (view === "charging") {
    return (
      <BottomSheet visible={visible} onClose={() => undefined}>
        <View className="items-center pb-8 pt-4">
          <ScanFace size={56} color={colors.navy} strokeWidth={1.4} />
          <Text className="mt-4 font-bold text-[18px]">패스키로 충전을 승인하는 중이에요</Text>
          <Text className="mt-1.5 text-[13px] text-sub">
            {cardLabel} · {formatUsd(total)}
          </Text>
          <ActivityIndicator className="mt-6" color={colors.navy} />
        </View>
      </BottomSheet>
    );
  }

  if (view === "cards") {
    return (
      <BottomSheet visible={visible} onClose={() => setView("form")}>
        <Text className="font-bold text-[18px]">충전할 카드</Text>
        <View className="mt-4 gap-1">
          {cards.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                setCardId(item.id);
                setView("form");
              }}
              className={`h-[52px] flex-row items-center justify-between rounded-xl px-4 ${
                item.id === card?.id ? "bg-tint" : ""
              }`}
            >
              <Text className="font-medium text-[15px]">
                {item.brand && t(item.brand)} •••• {item.label.slice(-4)}
              </Text>
              {item.id === card?.id && <Check size={18} color={colors.navy} />}
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">USDC 충전하기</Text>
      <Text className="mt-1.5 text-[13px] leading-[19px]">
        USDC는 1달러와 같은 가치의 디지털 달러예요.{"\n"}카드로 바로 충전할 수 있어요
      </Text>
      <View className="mt-4 flex-row flex-wrap gap-2">
        {CHARGE_PRESETS.map((value) => (
          <AmountChip
            key={value}
            label={`$${value}`}
            selected={preset === value}
            onPress={() => setPreset(value)}
          />
        ))}
        <AmountChip label="직접 입력" selected={preset === null} onPress={() => setPreset(null)} />
      </View>
      {preset === null && (
        <View className="mt-3">
          <View
            className={`h-12 flex-row items-center rounded-xl border bg-card px-4 ${
              amountError ? "border-terra" : "border-line"
            }`}
          >
            <Text className="text-[15px] text-sub">$</Text>
            <TextInput
              value={custom}
              onChangeText={(text) => setCustom(text.replace(/\D/g, "").slice(0, 4))}
              keyboardType="number-pad"
              placeholder={t("충전할 금액")}
              placeholderTextColor="#A29A83"
              autoFocus
              className="ml-1 flex-1 text-[15px] text-ink"
              style={[NO_FONT_PADDING, { fontFamily: fonts.regular }]}
            />
          </View>
          {amountError && <Text className="mt-1.5 text-[12px] text-terra">{amountError}</Text>}
        </View>
      )}

      {card ? (
        <View className="mt-3 h-[53px] flex-row items-center justify-between rounded-[14px] border border-line bg-card px-[15px]">
          <Text className="font-medium text-[15px]">{cardLabel}</Text>
          {cards.length > 1 && (
            <Pressable
              onPress={() => setView("cards")}
              className="flex-row items-center gap-0.5"
              hitSlop={8}
            >
              <Text className="font-medium text-[13px] text-navy">변경</Text>
              <ChevronRight size={14} color={colors.navy} />
            </Pressable>
          )}
        </View>
      ) : (
        <Pressable
          onPress={() => {
            onClose();
            router.push("/payment-methods/card");
          }}
          className="mt-3 h-[53px] flex-row items-center justify-between rounded-[14px] border border-dashed border-line px-[15px]"
        >
          <Text className="text-[14px] text-sub">충전할 카드가 없어요</Text>
          <View className="flex-row items-center gap-0.5">
            <Text className="font-medium text-[13px] text-navy">카드 등록</Text>
            <ChevronRight size={14} color={colors.navy} />
          </View>
        </Pressable>
      )}

      <View className="mt-3 gap-3 rounded-[14px] bg-card px-4 py-4">
        <SummaryRow label="받는 USDC" value={valid ? formatUsdc(amount) : "—"} />
        <SummaryRow label="카드 수수료" value={valid ? formatUsd(fee) : "—"} />
        <SummaryRow
          label="결제 금액"
          value={
            valid
              ? `${formatUsd(total)} (${t("약 {{text}}", { text: formatWon(usdcToWon(total)) })})`
              : "—"
          }
          bold
        />
      </View>

      <Pressable
        onPress={charge}
        disabled={!valid}
        className={`mt-6 h-[52px] items-center justify-center rounded-[10px] ${
          valid ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"
        }`}
      >
        <Text className={`font-bold text-[15px] ${valid ? "text-white" : "text-sub"}`}>
          {valid
            ? t("패스키로 충전하기 · {{total}}", { total: formatUsd(total) })
            : "충전할 금액을 골라 주세요"}
        </Text>
      </Pressable>
    </BottomSheet>
  );
}
