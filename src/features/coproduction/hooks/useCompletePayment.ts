import { router } from "expo-router";
import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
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
