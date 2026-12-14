import { ApiError } from "@/shared/api/apiError";
import { logout as logoutApi } from "@/shared/api/generated/auth/auth";
import {
  type SessionResponseMemberInfo as MemberInfo,
  MemberMeResponseArtistStatus,
  MemberMeResponseMemberType,
  type SessionResponse,
} from "@/shared/api/generated/model";
import { queryClient } from "@/shared/api/queryClient";
import { tokenStorage } from "@/shared/lib/storage";
import { type SessionUser, useSessionStore } from "@/shared/stores/sessionStore";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import { useCircleSessionStore } from "@/features/web3/store/circleSessionStore";

export type AuthProvider = SessionUser["provider"];

// 작가 심사 상태 → 화면 상태
// NOT_SUBMITTED: 신청 이력 없음(미신청), REVOKED(승인 취소)는 반려처럼 다시 신청하게 한다
const toArtistReview = (artistStatus?: string): SessionUser["artistReview"] => {
  switch (artistStatus) {
    case MemberMeResponseArtistStatus.NOT_SUBMITTED:
      return "none";
    case MemberMeResponseArtistStatus.APPROVED:
      return "approved";
    case MemberMeResponseArtistStatus.REJECTED:
    case MemberMeResponseArtistStatus.REVOKED:
      return "rejected";
    default:
      return "pending";
  }
};

// 서버 회원 정보 → 앱 세션 사용자
// memberType: FAN·ARTIST (관리자는 null), artistStatus: 작가만 NOT_SUBMITTED·PENDING·APPROVED·REJECTED·REVOKED
export const toSessionUser = (member: MemberInfo, provider: AuthProvider): SessionUser => {
  const isArtist = member.memberType === MemberMeResponseMemberType.ARTIST;

  return {
    memberId: member.memberId ?? 0,
    email: member.email ?? "",
    nickname: member.displayName ?? "",
    provider,
    role: isArtist ? "artist" : "fan",
    artistReview: isArtist ? toArtistReview(member.artistStatus) : undefined,
  };
};

// 계정에 묶인 기기 데이터 (서버 응답 캐시 · 지갑 연결 · 결제 수단)
const clearAccountData = () => {
  queryClient.clear();
  // 지갑 연결 · 결제 수단도 비워 다음 계정에 앞 계정 정보가 보이지 않게 한다
  useCircleSessionStore.getState().clear();
  useCircleSessionStore.setState({ autoConnectMemberId: undefined, checking: false });
  usePaymentMethodStore.getState().reset();
};

// 로그인·가입 응답의 토큰을 저장하고 세션 사용자를 돌려준다 (화면 이동은 호출한 쪽에서)
export const saveSession = (session: SessionResponse, provider: AuthProvider) => {
  const { accessToken, refreshToken, member } = session;
  if (!accessToken || !refreshToken || member?.memberId === undefined) {
    throw new ApiError({ status: 500, code: "INVALID_SESSION", message: "" });
  }
  // 다른 계정(또는 비로그인)으로 쌓인 캐시는 새 계정에 보이지 않게 비운다.
  // 로그아웃을 거치지 않은 계정 전환 · 비로그인 때 받은 화면 데이터 모두 해당
  if (useSessionStore.getState().user?.memberId !== member.memberId) clearAccountData();
  tokenStorage.setTokens(accessToken, refreshToken);

  return toSessionUser(member, provider);
};

// 이 기기의 세션 정리 (토큰·캐시·세션 상태)
export const clearSession = () => {
  clearAccountData();
  useSessionStore.getState().setLoggedIn(false);
};

// 로그아웃: 화면은 바로 정리하고, 서버에는 이 기기 refreshToken 폐기를 알린다
export const logout = () => {
  const refreshToken = tokenStorage.getRefreshToken();
  clearSession();
  if (!refreshToken) return;

  // 실패해도 기기 쪽은 이미 로그아웃 상태라 무시한다
  logoutApi({ refreshToken }).catch(() => undefined);
};
