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
import type { StudioProjectResponseParticipant as Participant } from "@/shared/api/generated/model/studioProjectResponseParticipant";
import type { StudioProjectCountry } from "@/shared/api/generated/model/studioProjectCountry";
import type { StudioProjectDetail } from "@/shared/api/generated/model/studioProjectDetail";
import { translated } from "@/shared/lib/translation";
import { registerPaymentDueKey } from "@/features/shipRegister/lib/shippingDate";
import { resolveFileUrl } from "@/shared/api/fileUrl";
import { parseServerDate } from "@/shared/api/serverDate";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { tr } from "@/shared/i18n";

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
  const base = tr("개당 {{fee}} 구간", { fee: formatWon(country.feePerUnit) });
  return next?.fromQuantity && next.feePerUnit
    ? tr("{{base}} · {{n}}개부터 {{fee}}", {
        base,
        n: next.fromQuantity,
        fee: formatWon(next.feePerUnit),
      })
    : base;
};

export const toManagedShip = (detail: StudioProjectDetail): ManagedShip => {
  const status = toStatus(detail);
  const paymentDeadline = parseServerDate(detail.paymentDeadline);
  const deadline = dateKeyOf(detail.fundingEndAt);
  // 결제 마감이 아직 없으면(모집 중) 모집 마감 + 48시간으로 본다
  const paymentDueKey =
    dateKeyOf(detail.paymentDeadline) || (deadline ? registerPaymentDueKey(deadline) : undefined);

  const countries = (detail.countries ?? []).flatMap((country): ShipCountry[] => {
    const code = toArrivalCountry(country.countryCode);
    if (!code) return [];
    return [
      {
        code,
        feeLabel: feeLabel(country),
        receiver:
          country.destination?.hubName ??
          tr("{{country}} 물류센터", { country: tr(COUNTRY_LABEL[code]) }),
        receiverAddress: country.destination?.address?.trim() || undefined,
        people: country.participantCount ?? 0,
        quantity: country.quantity ?? 0,
        shipPeople: country.shipmentParticipantCount ?? country.participantCount ?? 0,
        shipQuantity: country.shipmentQuantity ?? country.quantity ?? 0,
        pendingShipmentCount: country.pendingShipmentCount ?? undefined,
        shipped: country.shipmentStatus === "SHIPPED",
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
  });

  return {
    id: String(detail.projectId),
    version: detail.version ?? 0,
    title: translated(detail.translation, "title", detail.title) ?? "",
    image: resolveFileUrl(detail.thumbnailUrl) ?? "",
    status,
    price: detail.unitPrice ?? 0,
    maxPerPerson: detail.maxQuantityPerPerson ?? 0,
    targetAmount: detail.goalAmount ?? 0,
    fundedAmount: detail.fundedAmount ?? 0,
    tiers: (detail.priceTiers ?? [])
      .map((tier) => ({
        minQuantity: tier.fromQuantity ?? 1,
        price: tier.unitPrice ?? 0,
      }))
      .filter((tier) => tier.minQuantity > 1),
    countries,
    totalPeople: detail.participantCount ?? 0,
    totalQuantity: detail.currentQuantity ?? 0,
    paidPeople: detail.paidCount ?? 0,
    paidQuantity: detail.paidQuantity ?? 0,
    pendingPeople: detail.pendingCount ?? 0,
    deadline,
    paymentDueLabel: paymentDeadline ? remainingLabel(detail.paymentDeadline) : undefined,
    // 결제 기한 연장 · 결제 완료 처리는 마감 뒤에만 열린다
    paymentExpired:
      status === "paying" &&
      (detail.allowedActions?.includes("EXTEND_PAYMENT") ||
        detail.allowedActions?.includes("COMPLETE_PAYMENT") ||
        (paymentDeadline ? paymentDeadline.getTime() <= Date.now() : false)),
    failedConfirmed: detail.status === "FAILED" || detail.status === "TAKEN_DOWN",
    launchDate: monthDayLabel(detail.departedAt) || undefined,
    expectedShipDate: monthDayLabel(detail.expectedShippingDate) || undefined,
    expectedShipKey: dateKeyOf(detail.expectedShippingDate) || undefined,
    paymentDueKey,
    canEditShipDate: detail.status === "RECRUITING" || detail.status === "PAYMENT",
    productionStartedAt: monthDayLabel(detail.production?.startedAt) || undefined,
    sampleDoneAt: monthDayLabel(detail.production?.sampleCompletedAt) || undefined,
    canShip: detail.production?.canShip ?? false,
    allowedActions: detail.allowedActions ?? [],
    nextReminderAvailableAt: detail.nextReminderAvailableAt ?? undefined,
    // 지금 결제 다시 알리기를 보낼 수 있는지 (서버가 미결제 대상·기한·12시간 간격을 함께 판단)
    canRemind: detail.canRemind,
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
