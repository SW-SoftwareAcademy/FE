import { router } from "expo-router";
import { ChevronRight, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import type { PaymentMethod } from "@/features/coproduction/types";
import WalletCreateSheet from "@/features/paymentMethod/components/WalletCreateSheet";
import BackHeader from "@/shared/components/layout/BackHeader";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import useSyncWalletMethod from "@/features/wallet/hooks/useSyncWalletMethod";

function MethodRow({
  title,
  caption,
  highlighted,
  badge,
  onPress,
}: {
  title: string;
  caption: string;
  highlighted?: boolean;
  badge?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center justify-between rounded-xl px-4 py-3.5 ${
        highlighted ? "bg-tint" : ""
      }`}
    >
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-2">
          <Text className={`text-[15px] ${highlighted ? "font-bold" : "font-medium"}`}>
            {title}
          </Text>
          {badge && <Text className="font-bold text-[12px] text-navy">{badge}</Text>}
        </View>
        <Text className="text-[12px] text-sub">{caption}</Text>
      </View>
      <ChevronRight size={20} color={colors.sub} />
    </Pressable>
  );
}

function AddLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-1 self-start py-2.5 pl-4">
      <Plus size={15} color={colors.navy} />
      <Text className="font-medium text-[14px] text-navy">{label}</Text>
    </Pressable>
  );
}

export default function PaymentMethods() {
  // 이미 만든 실제 지갑을 결제 수단에 넣는다
  useSyncWalletMethod();
  const { methods, defaultCardId, setDefaultCard, removeCard } = usePaymentMethodStore();
  const [selectedCard, setSelectedCard] = useState<PaymentMethod | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const cards = [...methods.filter(({ kind }) => kind === "card")].sort(
    (a, b) => Number(b.id === defaultCardId) - Number(a.id === defaultCardId),
  );
  const wallet = methods.find(({ kind }) => kind === "usdc");
  const showToast = useToastStore((state) => state.show);
  const t = useT();

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="결제 수단" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 }}
      >
        <Text className="font-bold text-[16px]">카드</Text>
        <View className="mt-2.5">
          {cards.length === 0 && (
            <Text className="px-4 py-3.5 text-[13px] text-sub">아직 등록된 카드가 없어요</Text>
          )}
          {cards.map((card) => (
            <MethodRow
              key={card.id}
              title={card.label}
              caption={
                card.expiryLabel
                  ? t("{{brand}} · 만료 {{date}}", {
                      brand: card.brand && t(card.brand),
                      date: card.expiryLabel,
                    })
                  : t("결제할 때 카드 정보를 입력해요")
              }
              highlighted={card.id === defaultCardId}
              badge={card.id === defaultCardId ? "기본" : undefined}
              // '카드 결제'(저장 카드 아님)는 지우거나 바꿀 게 없다
              onPress={card.expiryLabel ? () => setSelectedCard(card) : undefined}
            />
          ))}
          <AddLink label="카드 등록" onPress={() => router.push("/payment-methods/card")} />
        </View>

        <Text className="mt-7 font-bold text-[16px]">스테이블코인</Text>
        <View className="mt-2.5">
          {wallet ? (
            <MethodRow
              title={wallet.label}
              caption={t("잔액 {{balance}} · {{address}}", {
                balance: wallet.balanceLabel,
                address: wallet.address,
              })}
              onPress={() => router.push("/wallet")}
            />
          ) : (
            <>
              <Text className="px-4 py-3.5 text-[13px] text-sub">아직 만든 지갑이 없어요</Text>
              <AddLink label="USDC 지갑 만들기" onPress={() => setWalletOpen(true)} />
            </>
          )}
        </View>

        <Text className="mt-5 text-[12px] leading-[19px] text-sub">
          탑승할 때 기본 카드가 먼저 선택돼요.{"\n"}USDC는 미국·일본·필리핀에서만 쓸 수 있어요
        </Text>
      </ScrollView>

      <BottomSheet
        visible={selectedCard !== null && !confirmDelete}
        onClose={() => setSelectedCard(null)}
      >
        {selectedCard && (
          <View className="pb-2">
            <Text className="font-bold text-[18px]">{selectedCard.label}</Text>
            <Text className="mt-1 text-[13px] text-sub">
              {t("{{brand}} · 만료 {{date}}", {
                brand: selectedCard.brand && t(selectedCard.brand),
                date: selectedCard.expiryLabel,
              })}
            </Text>
            <View className="mt-5">
              {selectedCard.id !== defaultCardId && (
                <Pressable
                  onPress={() => {
                    setDefaultCard(selectedCard.id);
                    setSelectedCard(null);
                    showToast("기본 카드로 설정했어요");
                  }}
                  className="h-[52px] justify-center"
                >
                  <Text className="font-medium text-[15px]">기본 카드로 설정</Text>
                </Pressable>
              )}
              <Pressable onPress={() => setConfirmDelete(true)} className="h-[52px] justify-center">
                <Text className="font-medium text-[15px] text-terra">카드 삭제</Text>
              </Pressable>
            </View>
          </View>
        )}
      </BottomSheet>

      <ConfirmDialog
        visible={confirmDelete}
        title="이 카드를 삭제할까요?"
        description={"탑승 중인 배는 다른 결제 수단으로\n결제 알림을 받게 돼요"}
        confirmLabel="삭제하기"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (selectedCard) removeCard(selectedCard.id);
          setConfirmDelete(false);
          setSelectedCard(null);
          showToast("카드를 삭제했어요");
        }}
      />

      <WalletCreateSheet visible={walletOpen} onClose={() => setWalletOpen(false)} />
    </SafeAreaView>
  );
}
