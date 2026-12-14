import type { ShipCountry } from "@/features/shipManage/types";

export type ShipmentState = "shipped" | "skip" | "target";

// 나라 배의 발송 처리 상태: 이미 발송(읽기만) · 보낼 탑승자 0명(건너뜀) · 송장 입력 대상
export const shipmentStateOf = (country: ShipCountry): ShipmentState => {
  if (country.shipped || country.shipment?.shipped) return "shipped";
  // 서버가 pendingShipmentCount 를 안 주면 결제 완료 발송 인원으로 본다
  const pending = country.pendingShipmentCount ?? country.shipPeople;
  return pending > 0 ? "target" : "skip";
};

export const shipmentTargets = (countries: ShipCountry[]) =>
  countries.filter((country) => shipmentStateOf(country) === "target");
