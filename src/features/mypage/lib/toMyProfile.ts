import type { ArtistApplyStatus } from "@/features/artistApply/store/artistApplyStore";
import { AGE_GROUP_CODE, AGE_GROUPS } from "@/features/auth/constants";
import type { MyProfile } from "@/features/mypage/types";
import { CURRENCIES, LANGUAGES } from "@/features/settings/constants";
import type { MemberMeResponse } from "@/shared/api/generated/model";
import { parseServerDate } from "@/shared/api/serverDate";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { tr } from "@/shared/i18n";

// REVOKED(승인 취소)는 세션(toSessionUser)과 같이 반려로 보고 다시 신청하게 한다
const APPLY_STATUS: Record<string, ArtistApplyStatus> = {
  NOT_SUBMITTED: "none",
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  REVOKED: "rejected",
};

export const toLanguage = (value?: string) =>
  LANGUAGES.find(({ code }) => code === value)?.code ?? "ko";

export const toCurrency = (value?: string) =>
  CURRENCIES.find(({ code }) => code === value)?.code ?? "KRW";

// 회원 나라에는 배송 국가 외에 한국(KR)도 올 수 있다 (지원 국가 목록에 추가됨, 배송은 안 됨)
const MEMBER_ONLY_LABEL: Record<string, string> = { KR: "한국" };

export const countryLabel = (code?: string) =>
  code ? (COUNTRY_LABEL[code as CountryCode] ?? MEMBER_ONLY_LABEL[code] ?? code) : "";

const joinedLabel = (value?: string) => {
  const date = parseServerDate(value);
  return date
    ? tr("{{year}}년 {{month}}월 가입", { year: date.getFullYear(), month: date.getMonth() + 1 })
    : "";
};

// 신청 배너는 최근 작가 신청(artistApplication)으로 만든다 · 팬은 artistStatus 가 null 일 수 있다
// 승인 취소(REVOKED)는 최근 신청이 승인이어도 반려로 보고 다시 신청하게 한다
const applyStatus = (me: MemberMeResponse): ArtistApplyStatus => {
  if (me.artistStatus === "REVOKED") return "rejected";
  const status = me.artistApplication?.status ?? me.artistStatus ?? "NOT_SUBMITTED";
  return APPLY_STATUS[status] ?? "none";
};

export const toMyProfile = (me: MemberMeResponse): MyProfile => ({
  nickname: me.nickname ?? "",
  email: me.email ?? "",
  joinedLabel: joinedLabel(me.joinedAt),
  profileImageUrl: me.profileImageUrl,
  age: AGE_GROUPS.find((group) => AGE_GROUP_CODE[group] === me.ageGroup),
  countryCode: me.countryCode,
  language: toLanguage(me.preferredLanguage),
  currency: toCurrency(me.displayCurrency),
  followingCount: me.summary?.followingCount ?? 0,
  proposalCount: me.summary?.proposalCount ?? 0,
  surveyResponseCount: me.summary?.surveyResponseCount ?? 0,
  pastParticipationCount: me.summary?.pastParticipationCount ?? 0,
  defaultAddressSummary: me.defaultAddress?.summary,
  artistApply: {
    status: applyStatus(me),
    appliedAt: parseServerDate(me.artistApplication?.appliedAt),
    revoked: me.artistStatus === "REVOKED",
  },
});
