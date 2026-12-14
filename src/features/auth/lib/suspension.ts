import { tr } from "@/shared/i18n";
import { formatDotDate } from "@/shared/lib/deadline";

// 정지 계정 로그인 응답 (AUTH403_01 + data.accountStatus=SUSPENDED, QA #177)
export interface Suspension {
  reason?: string;
  suspendedUntil?: string;
  indefinite: boolean;
}

// accountStatus 가 SUSPENDED 일 때만 정지 정보로 본다 (탈퇴 등 다른 AUTH403_01 은 undefined)
export const parseSuspension = (data: unknown): Suspension | undefined => {
  if (!data || typeof data !== "object") return undefined;
  const value = data as {
    accountStatus?: unknown;
    reason?: unknown;
    suspendedUntil?: unknown;
    indefinite?: unknown;
  };
  if (value.accountStatus !== "SUSPENDED") return undefined;

  const reason = typeof value.reason === "string" && value.reason.trim() ? value.reason : undefined;
  const suspendedUntil =
    typeof value.suspendedUntil === "string" && value.suspendedUntil
      ? value.suspendedUntil
      : undefined;
  return { reason, suspendedUntil, indefinite: value.indefinite === true };
};

// 안내 문구: 사유 · 기간(무기한) · 문의 방법
export const describeSuspension = (suspension: Suspension) => {
  const until = suspension.indefinite ? "" : formatDotDate(suspension.suspendedUntil);
  return [
    suspension.reason ? tr("사유: {{reason}}", { reason: suspension.reason }) : undefined,
    suspension.indefinite
      ? tr("기간: 무기한")
      : until
        ? tr("기간: {{date}}까지", { date: until })
        : undefined,
    tr("문의: 고객센터에서 도움을 받을 수 있어요"),
  ]
    .filter(Boolean)
    .join("\n");
};
