import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import type { PaymentMethod } from "@/features/coproduction/types";

export default function useAddPaymentMethod(onReturn: () => void) {
  const [walletVisible, setWalletVisible] = useState(false);
  const waitingCard = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!waitingCard.current) return;
      waitingCard.current = false;
      onReturn();
    }, [onReturn]),
  );

  const create = (kind: PaymentMethod["kind"]) => {
    if (kind === "usdc") {
      setWalletVisible(true);
      return;
    }
    waitingCard.current = true;
    router.push("/payment-methods/card");
  };

  return {
    create,
    walletSheet: {
      visible: walletVisible,
      onClose: () => setWalletVisible(false),
      onCreated: onReturn,
    },
  };
}
