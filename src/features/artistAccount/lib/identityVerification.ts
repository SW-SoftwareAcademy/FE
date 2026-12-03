// 작가 본인인증 (포트원 테스트 채널 · NHN KCP). 실제 서비스용 본인확인은 아니다
import { dateKeyOf } from "@/features/artistMode/lib/serverMap";
import { toApiError } from "@/shared/api/apiError";
import type { ArtistIdentityStatus } from "@/shared/api/generated/model";
import { tr } from "@/shared/i18n";

export type IdentityView =
  | { kind: "loading" }
  // 서버 설정이 없어 시작할 수 없다 ("준비 중")
  | { kind: "unavailable" }
  | { kind: "verified"; name: string; dateLabel: string }
  // 인증창은 열었지만 완료 확인 전 (이어서 확인하거나 다시 시작)
  | { kind: "pending"; pendingId: string }
  | { kind: "start" };

// "2026년 12월 3일" (KST 기준)
export const verifiedDateLabel = (value?: string | null) => {
  const [year, month, day] = dateKeyOf(value).split("-");
  return year
    ? tr("{{year}}년 {{month}}월 {{day}}일", {
        year: Number(year),
        month: Number(month),
        day: Number(day),
      })
    : "";
};

// 조회 응답 → 화면 상태 (이미 인증한 이름은 설정이 빠져도 보여 준다)
export const toIdentityView = (status?: ArtistIdentityStatus | null): IdentityView => {
  if (!status) return { kind: "loading" };
  const name = status.verifiedName?.trim();
  if (status.verified && name) {
    return { kind: "verified", name, dateLabel: verifiedDateLabel(status.verifiedAt) };
  }
  if (!status.available) return { kind: "unavailable" };
  if (status.pendingVerificationId) {
    return { kind: "pending", pendingId: status.pendingVerificationId };
  }
  return { kind: "start" };
};

// 서버 오류 코드 → 안내 문구
const IDENTITY_ERROR: Record<string, string> = {
  ARTIST409_60: "본인인증이 아직 끝나지 않았어요 · 인증창을 끝까지 진행해 주세요",
  ARTIST409_61: "본인인증이 실패했거나 시간이 지났어요 · 처음부터 다시 인증해 주세요",
  ARTIST409_62: "이 본인인증 결과는 쓸 수 없어요 · 고객센터에 문의해 주세요",
  ARTIST404_60: "내가 시작한 본인인증이 아니에요 · 다시 인증해 주세요",
  ARTIST503_60: "본인인증을 준비하고 있어요 · 잠시 뒤 다시 시도해 주세요",
};

export const identityErrorMessage = (error: unknown, fallback: string) => {
  const apiError = toApiError(error);
  if (apiError.isNetworkError) return tr("네트워크 연결을 확인해 주세요");
  const message = IDENTITY_ERROR[apiError.code];
  return message ? tr(message) : apiError.message || tr(fallback);
};
