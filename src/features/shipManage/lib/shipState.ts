import { daysLeft } from "@/features/artistSurvey/lib/surveyResult";
import { COUNTRY_INFO, MANAGED_SHIPS } from "@/features/shipManage/api/shipManageMock";
import type { ManagedShip, Passenger, ShipChange } from "@/features/shipManage/types";
import type { RegisteredShip } from "@/features/shipRegister/types";
import type { StudioShip } from "@/features/studio/types";

export const fromRegistered = (ship: RegisteredShip): ManagedShip => ({
  id: ship.id,
  status: "recruiting",
  price: ship.price,
  maxPerPerson: 0,
  targetAmount: ship.targetAmount,
  tiers: [],
  countries: ship.countries.map((code) => COUNTRY_INFO[code]),
  passengers: [],
  deadline: ship.deadline,
});

export const resolveShip = (
  id: string,
  registered: RegisteredShip[],
  change: ShipChange | undefined,
): ManagedShip | undefined => {
  const fromList = registered.find((ship) => ship.id === id);
  const base = MANAGED_SHIPS[id] ?? (fromList ? fromRegistered(fromList) : undefined);
  if (!base) return undefined;
  if (!change) return base;
  return {
    ...base,
    status: change.status ?? base.status,
    deadline: change.deadline ?? base.deadline,
    paymentDueLabel: change.paymentDueLabel ?? base.paymentDueLabel,
    paymentExpired: change.paymentExpired ?? base.paymentExpired,
    productionStartedAt: change.productionStartedAt ?? base.productionStartedAt,
    launchDate: change.launchDate ?? base.launchDate,
  };
};

export const sumPassengers = (passengers: Passenger[]) =>
  passengers.reduce(
    (total, item) => ({ people: total.people + 1, quantity: total.quantity + item.quantity }),
    { people: 0, quantity: 0 },
  );

export const splitPaid = (passengers: Passenger[]) => ({
  paid: sumPassengers(passengers.filter((item) => item.paid)),
  waiting: sumPassengers(passengers.filter((item) => !item.paid)),
});

export const todayLabel = () => {
  const now = new Date();
  return `${now.getMonth() + 1}월 ${now.getDate()}일`;
};

const deadlineDetail = (deadline: string) => {
  const left = daysLeft(deadline);
  return left <= 0 ? "오늘 마감" : `마감 D-${left}`;
};

export const applyChangeToStudioShip = (
  ship: StudioShip,
  change: ShipChange | undefined,
): StudioShip => {
  if (!change) return ship;
  const status = change.status ?? ship.status;
  let detail = ship.detail;
  if (change.failedConfirmed) detail = "실패 처리 완료";
  else if (change.status === "recruiting" && change.deadline)
    detail = deadlineDetail(change.deadline);
  else if (status === "paying" && change.paymentExpired === false) detail = "결제 기한 연장";
  else if (change.status === "paid") detail = "제작 시작 전";
  else if (change.status === "making") detail = "샘플 전";
  else if (change.status === "made") detail = "송장 입력 전";
  else if (change.status === "shipped") detail = todayLabel();
  return {
    ...ship,
    status,
    detail,
    deadlineAt: change.deadline ?? ship.deadlineAt,
  };
};
