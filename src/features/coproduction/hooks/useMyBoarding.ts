import { useMemo } from "react";
import {
  type Boarding,
  type Payment,
  useBoardingStore,
  type Waitlist,
} from "@/features/coproduction/store/boardingStore";
import type { CoproductionDetail } from "@/features/coproduction/types";
import { MY_COUNTRY } from "@/shared/constants/country";

const withQuantity = (item: CoproductionDetail, quantity: number, people: number) => ({
  ...item,
  currentQuantity: item.currentQuantity + quantity,
  participantCount: item.participantCount + people,
  shippingCountries: item.shippingCountries.map((country) =>
    country.code === MY_COUNTRY
      ? {
          ...country,
          quantity: country.quantity + quantity,
          peopleCount: country.peopleCount + people,
        }
      : country,
  ),
});

const applyBoarding = (item: CoproductionDetail, stored: Boarding | null | undefined) => {
  if (stored === undefined) return item;

  const presetQuantity = item.boardingNumber ? (item.myQuantity ?? 0) : 0;
  const base = presetQuantity > 0 ? withQuantity(item, -presetQuantity, -1) : item;
  const cleared: CoproductionDetail = { ...base, boardingNumber: undefined, myQuantity: undefined };

  if (!stored) return cleared;

  return {
    ...withQuantity(cleared, stored.quantity, 1),
    boardingNumber: stored.boardingNumber,
    myQuantity: stored.quantity,
  };
};

const applyWaitlist = (item: CoproductionDetail, waitlist: Waitlist | null | undefined) =>
  waitlist
    ? {
        ...item,
        waitNumber: waitlist.waitNumber,
        waitingCount: (item.waitingCount ?? 0) + 1,
        myQuantity: waitlist.quantity,
      }
    : item;

const applyPayment = (item: CoproductionDetail, payment: Payment | undefined) =>
  payment && item.boardingNumber
    ? { ...item, myPaid: true, paidPeople: (item.paidPeople ?? 0) + 1 }
    : item;

export default function useMyBoarding(item: CoproductionDetail) {
  const stored = useBoardingStore((state) => state.boardings[item.id]);
  const waitlist = useBoardingStore((state) => state.waitlists[item.id]);
  const payment = useBoardingStore((state) => state.payments[item.id]);

  return useMemo(
    () => ({
      item: applyPayment(applyWaitlist(applyBoarding(item, stored), waitlist), payment),
      boarding: stored ?? null,
      waitlist: waitlist ?? null,
      payment: payment ?? null,
    }),
    [item, stored, waitlist, payment],
  );
}
