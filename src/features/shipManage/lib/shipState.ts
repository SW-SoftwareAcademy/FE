import {
  dateKeyOf,
  monthDayLabel,
  remainingLabel,
  toArrivalCountry,
} from "@/features/artistMode/lib/serverMap";
import type {
  ManagedShip,
  ManagedStatus,
  Passenger,
  ShipCountry,
} from "@/features/shipManage/types";
import type { Participant } from "@/shared/api/generated/model/participant";
import type { StudioProjectCountry } from "@/shared/api/generated/model/studioProjectCountry";
import type { StudioProjectDetail } from "@/shared/api/generated/model/studioProjectDetail";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { parseServerDate } from "@/shared/api/serverDate";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";

// Notion 명세(A04)에는 있고 Swagger 타입에는 빠진 값
type CountryExtra = StudioProjectCountry & {
  destination?: { hubName?: string; address?: string } | null;
};
type TierExtra = { minQuantity?: number; fromQuantity?: number; unitPrice?: number };
type DetailExtra = {
  nextReminderAvailableAt?: string | null;
};

const toStatus = (detail: StudioProjectDetail): ManagedStatus => {
  switch (detail.status) {
    case "RECRUITING":
      // 마감 후 목표 미달 → 작가가 연장하거나 실패를 확정해야 한다
      return detail.allowedActions?.includes("CONFIRM_FAILURE") ? "failed" : "recruiting";
    case "PAYMENT":
      return "paying";
    case "PRODUCTION":
      if (detail.displayState === "PAYMENT_COMPLETE") return "paid";
      if (detail.displayState === "PRODUCTION_COMPLETE") return "made";
      return detail.production?.startedAt ? "making" : "paid";
    case "SHIPPED":
      return "shipped";
    default:
      return "failed";
  }
};

const feeLabel = (country: StudioProjectCountry) => {
  if (!country.feePerUnit) return "";
  const next = country.nextShippingTier;
  const base = `개당 ${formatWon(country.feePerUnit)} 구간`;
  return next?.fromQuantity && next.feePerUnit
    ? `${base} · ${next.fromQuantity}개부터 ${formatWon(next.feePerUnit)}`
    : base;
};

export const toManagedShip = (detail: StudioProjectDetail): ManagedShip => {
  const extra = detail as StudioProjectDetail & DetailExtra;
  const status = toStatus(detail);
  const paymentDeadline = parseServerDate(detail.paymentDeadline);

  const countries = ((detail.countries ?? []) as CountryExtra[]).flatMap(
    (country): ShipCountry[] => {
      const code = toArrivalCountry(country.countryCode);
      if (!code) return [];
      return [
        {
          code,
          feeLabel: feeLabel(country),
          receiver: country.destination?.hubName ?? `${COUNTRY_LABEL[code]} 물류센터`,
          receiverAddress: country.destination?.address?.trim() || undefined,
          people: country.participantCount ?? 0,
          quantity: country.quantity ?? 0,
          shipPeople: country.shipmentParticipantCount ?? country.participantCount ?? 0,
          shipQuantity: country.shipmentQuantity ?? country.quantity ?? 0,
          shipment: country.trackingNumber
            ? {
                carrier: country.carrier ?? "",
                tracking: country.trackingNumber,
                link: country.trackingUrl ?? "",
                shipped: country.shipmentStatus === "SHIPPED",
              }
            : undefined,
        },
      ];
    },
  );

  return {
    id: String(detail.projectId),
    version: detail.version ?? 0,
    title: detail.title ?? "",
    image: resolveFileUrl(detail.thumbnailUrl) ?? "",
    status,
    price: detail.unitPrice ?? 0,
    maxPerPerson: detail.maxQuantityPerPerson ?? 0,
    targetAmount: detail.goalAmount ?? 0,
    fundedAmount: detail.fundedAmount ?? 0,
    tiers: ((detail.priceTiers ?? []) as TierExtra[])
      .map((tier) => ({
        minQuantity: tier.minQuantity ?? tier.fromQuantity ?? 1,
        price: tier.unitPrice ?? 0,
      }))
      .filter((tier) => tier.minQuantity > 1),
    countries,
    totalPeople: detail.participantCount ?? 0,
    totalQuantity: detail.currentQuantity ?? 0,
    paidPeople: detail.paidCount ?? 0,
    paidQuantity: detail.paidQuantity ?? 0,
    pendingPeople: detail.pendingCount ?? 0,
    deadline: dateKeyOf(detail.fundingEndAt),
    paymentDueLabel: paymentDeadline ? remainingLabel(detail.paymentDeadline) : undefined,
    paymentExpired:
      status === "paying" &&
      (detail.allowedActions?.includes("EXTEND_PAYMENT") ||
        (paymentDeadline ? paymentDeadline.getTime() <= Date.now() : false)),
    failedConfirmed: detail.status === "FAILED" || detail.status === "TAKEN_DOWN",
    launchDate: monthDayLabel(detail.departedAt) || undefined,
    expectedShipDate: monthDayLabel(detail.expectedShippingDate) || undefined,
    productionStartedAt: monthDayLabel(detail.production?.startedAt) || undefined,
    sampleDoneAt: monthDayLabel(detail.production?.sampleCompletedAt) || undefined,
    canShip: detail.production?.canShip ?? false,
    allowedActions: detail.allowedActions ?? [],
    nextReminderAvailableAt: extra.nextReminderAvailableAt ?? undefined,
  };
};

export const toPassenger = (item: Participant): Passenger => ({
  id: String(item.participationId),
  nickname: item.nickname ?? "",
  country: toArrivalCountry(item.countryCode) ?? "JP",
  quantity: item.quantity ?? 0,
  boardedAt: monthDayLabel(item.boardedAt),
  paid: item.paymentStatus === "PAID",
});
