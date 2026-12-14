import type { Shipment } from "@/features/shipManage/types";
import { getApiErrorMessage, toApiError } from "@/shared/api/apiError";
import { tr } from "@/shared/i18n";

// 서버 계약(ProjectShipmentRequest): 송장 번호 필수 · 50자, 조회 링크 선택 · 500자 HTTP(S).
// 업체마다 확정된 송장 규칙이 없어 숫자 · EMS 패턴은 강제하지 않는다 (Notion QA 전달 13절)
export const TRACKING_MAX = 50;
export const TRACKING_LINK_MAX = 500;

// http(s):// + 점이 있는 도메인, 공백 없음 (눌렀을 때 열리지 않는 값만 막는다)
const LINK_PATTERN = /^https?:\/\/[^\s/?#.]+(\.[^\s/?#.]+)+([/?#]\S*)?$/i;

export const isTrackingLink = (link: string) => LINK_PATTERN.test(link.trim());

export interface ShipmentInputErrors {
  tracking?: string;
  link?: string;
}

export const shipmentInputErrors = (shipment: Shipment): ShipmentInputErrors => {
  const errors: ShipmentInputErrors = {};
  if (shipment.tracking.trim().length > TRACKING_MAX) {
    errors.tracking = tr("송장 번호는 {{n}}자까지 입력할 수 있어요", { n: TRACKING_MAX });
  }
  const link = shipment.link.trim();
  if (link.length > TRACKING_LINK_MAX) {
    errors.link = tr("배송 조회 링크는 {{n}}자까지 입력할 수 있어요", { n: TRACKING_LINK_MAX });
  } else if (link && !isTrackingLink(link)) {
    errors.link = tr("https:// 로 시작하는 배송 조회 주소를 넣어 주세요");
  }
  return errors;
};

// 택배사 · 송장 번호가 있고 형식 오류가 없으면 발송 처리할 수 있다
export const isShipmentReady = (shipment: Shipment) => {
  const errors = shipmentInputErrors(shipment);
  return Boolean(shipment.carrier && shipment.tracking.trim() && !errors.tracking && !errors.link);
};

// 발송 처리 실패 문구: 400 은 서버 원문 대신 입력을 확인하라는 앱 문구
export const shipmentErrorMessage = (error: unknown) => {
  const apiError = toApiError(error);
  if (apiError.status === 400) return tr("송장 번호나 배송 조회 링크를 다시 확인해 주세요");
  return getApiErrorMessage(apiError, tr("발송 처리를 하지 못했어요"));
};
