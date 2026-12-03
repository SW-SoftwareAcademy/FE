// 안전결제(에스크로) API (backend-api.md 4장). 상태는 앱 응답이 아니라 체인 이벤트로만 확정된다
import { web3Request } from "@/features/web3/api/web3Client";

export type EscrowState =
  "NONE" | "CREATED" | "FUNDED" | "SHIPPED" | "DISPUTED" | "RELEASED" | "REFUNDED";

export type EscrowNextAction = "PAY" | "CLAIM_REFUND" | "CONFIRM_RECEIPT" | "DISPUTE";
export type EscrowPendingKind = "DEPOSIT" | "CLAIM_REFUND" | "CONFIRM_RECEIPT" | "DISPUTE";

export interface EscrowTransaction {
  kind:
    | "CREATE"
    | "DEPOSIT"
    | "SHIP"
    | "DELIVER"
    | "AUTO_CONFIRM"
    | "RELEASE"
    | "REFUND"
    | "DISPUTE"
    | "RESOLVE";
  txHash: string;
  blockNumber: number;
  confirmedAt: string;
}

export interface EscrowStatus {
  orderId: string;
  state: EscrowState;
  amount: string | null;
  shipDeadline: string | null;
  // 배송 도착 기록 시각 · 그 뒤 5일이 지나면 자동 구매확정되는 시각 (도착 전이면 null)
  deliveredAt?: string | null;
  autoConfirmAt?: string | null;
  // 예치와 같은 거래에서 발행된 탑승권 NFT (예치 전이면 null)
  boardingPass?: BoardingPass | null;
  pending: { kind: EscrowPendingKind; challengeId: string; txHash: string | null } | null;
  transactions: EscrowTransaction[];
  nextActions: EscrowNextAction[];
  // 시연 서버만: 금액 나누기 · 구매자가 누르는 시연 버튼 (아니면 null)
  demo?: EscrowDemo | null;
}

// 탑승권 NFT (ERC-721 · 양도 불가). tokenId 는 10진수 문자열
export interface BoardingPass {
  contractAddress: string;
  tokenId: string;
  tokenUri: string | null;
}

export interface EscrowDemo {
  amountDivisor: number;
  selfServe: boolean;
}

export type DemoOperation = "ship" | "deliver" | "resolve";

export interface PaymentRequest {
  orderId: string;
  amount: string;
  shipDeadline: string;
  escrowAddress: string;
  challengeIds: string[];
  demo?: EscrowDemo | null;
}

export interface DisputePhoto {
  uri: string;
}

const DEMO_PATH: Record<DemoOperation, string> = {
  ship: "demo-shipment",
  deliver: "demo-delivery",
  resolve: "demo-resolution",
};

const orderPath = (participationId: number) => `/api/v1/web3/orders/${participationId}`;

// 같은 요청을 두 번 보내도 한 번만 처리되게 (서버 Idempotency-Key)
const idempotencyKey = () =>
  `jgb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
};

export const escrowApi = {
  status: (participationId: number) =>
    web3Request<EscrowStatus>({ url: `${orderPath(participationId)}/escrow`, method: "GET" }),

  paymentRequest: (participationId: number) =>
    web3Request<PaymentRequest>({
      url: `${orderPath(participationId)}/payment-request`,
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey() },
    }),

  refundRequest: (participationId: number) =>
    web3Request<{ challengeId: string }>({
      url: `${orderPath(participationId)}/refund-request`,
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey() },
    }),

  receiptConfirmation: (participationId: number) =>
    web3Request<{ challengeId: string }>({
      url: `${orderPath(participationId)}/receipt-confirmation`,
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey() },
    }),

  // 시연 전용: 운영 쪽 단계(작가 발송 · 분쟁 환불 결정)를 시연 서버 운영 지갑이 기록한다
  demoOperate: (participationId: number, operation: DemoOperation) =>
    web3Request<{ txHash: string }>({
      url: `${orderPath(participationId)}/${DEMO_PATH[operation]}`,
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey() },
    }),

  // 사진 · 설명은 서버 비공개 저장소에만 둔다 (체인에 올리지 않음)
  dispute: (participationId: number, input: { description: string; photos: DisputePhoto[] }) => {
    const form = new FormData();
    form.append("description", input.description);
    input.photos.forEach((photo, index) => {
      const ext = photo.uri.split("?")[0]?.split(".").pop()?.toLowerCase() ?? "jpg";
      form.append("photos", {
        uri: photo.uri,
        name: `photo-${index + 1}.${MIME[ext] ? ext : "jpg"}`,
        type: MIME[ext] ?? "image/jpeg",
      } as unknown as Blob);
    });
    return web3Request<{ challengeId: string; evidenceId: string }>({
      url: `${orderPath(participationId)}/disputes`,
      method: "POST",
      data: form,
      headers: { "Idempotency-Key": idempotencyKey(), "Content-Type": "multipart/form-data" },
    });
  },
};
