import { useMemo } from "react";
import { applyMine } from "@/features/coproduction/lib/applyMine";
import { useBoardingStore } from "@/features/coproduction/store/boardingStore";
import type { CoproductionDetail } from "@/features/coproduction/types";

export default function useMyBoarding(item: CoproductionDetail) {
  const stored = useBoardingStore((state) => state.boardings[item.id]);
  const waitlist = useBoardingStore((state) => state.waitlists[item.id]);
  const payment = useBoardingStore((state) => state.payments[item.id]);

  return useMemo(
    () => ({
      item: applyMine(item, { boarding: stored, waitlist, payment }),
      boarding: stored ?? null,
      waitlist: waitlist ?? null,
      payment: payment ?? null,
    }),
    [item, stored, waitlist, payment],
  );
}
