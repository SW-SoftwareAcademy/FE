import { router } from "expo-router";
import { toUsdc } from "@/features/coproduction/lib/boardingEstimate";
import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
import { findPaymentMethod } from "@/features/coproduction/store/paymentMethodStore";
import { useWalletStore } from "@/features/wallet/store/walletStore";
import type { CoproductionDetail, PaymentMethodId } from "@/features/coproduction/types";

export const isLastPayment = (item: CoproductionDetail) =>
  item.totalPeople !== undefined && (item.paidPeople ?? 0) + 1 >= item.totalPeople;

export default function useCompletePayment() {
  const pay = useBoardingStore((state) => state.pay);

  return (
    item: CoproductionDetail,
    paymentMethodId: PaymentMethodId,
    amount: number,
    from: "detail" | "payScreen",
  ) => {
    pay(item.id, { paymentMethodId, amount, paidAt: new Date().toISOString() });

    if (findPaymentMethod(paymentMethodId)?.kind === "usdc") {
      useWalletStore.getState().record({
        kind: "payment",
        title: item.title,
        caption: `공동제작 결제 · No.${item.boardingNumber}`,
        amount: -Number(toUsdc(amount)),
        ticketId: item.id,
      });
    }

    if (isLastPayment(item)) {
      const target = {
        pathname: "/coproductions/launch/[coproductionId]" as const,
        params: { coproductionId: item.id },
      };
      if (from === "payScreen") router.replace(target);
      else router.push(target);
      return;
    }

    if (from === "payScreen") router.back();
  };
}
