import { toPolicyTerms } from "@/features/settings/lib/policyTerms";
import { toProfileRequest } from "@/features/mypage/lib/profileRequest";
import { toMyProposal, toMySurveyResponse } from "@/features/mypage/lib/toMyActivity";
import { countryLabel, toMyProfile } from "@/features/mypage/lib/toMyProfile";
import {
  notificationHref,
  notificationTimeLabel,
  toAppNotification,
} from "@/features/notification/lib/toAppNotification";

describe("회원 나라 표시", () => {
  it("배송 국가 외에 한국(KR)도 이름으로 보여 준다", () => {
    expect(countryLabel("JP")).toBe("일본");
    expect(countryLabel("KR")).toBe("한국");
    expect(countryLabel("FR")).toBe("FR");
  });
});

describe("toMyProfile", () => {
  it("내 정보 응답을 화면 값으로 바꾼다", () => {
    const profile = toMyProfile({
      nickname: "나루터지기",
      joinedAt: "2026-11-03T20:00:00",
      preferredLanguage: "ja",
      displayCurrency: "JPY",
      artistStatus: "REJECTED",
      summary: { followingCount: 2, proposalCount: 3 },
    });

    expect(profile.joinedLabel).toBe("2026년 11월 가입");
    expect(profile.language).toBe("ja");
    expect(profile.currency).toBe("JPY");
    expect(profile.followingCount).toBe(2);
    expect(profile.surveyResponseCount).toBe(0);
    expect(profile.artistApply.status).toBe("rejected");
  });

  it("작가 신청 상태는 최근 신청(artistApplication)을 따른다", () => {
    const pending = toMyProfile({
      artistApplication: { status: "PENDING", appliedAt: "2026-11-06T09:30:00" },
    });

    expect(pending.artistApply.status).toBe("pending");
  });

  it("승인 취소(REVOKED)는 최근 신청이 승인이어도 반려로 보고 따로 표시한다", () => {
    const { artistApply } = toMyProfile({
      artistStatus: "REVOKED",
      artistApplication: { status: "APPROVED" },
    });

    expect(artistApply).toMatchObject({ status: "rejected", revoked: true });
  });

  it("모르는 언어·통화는 기본값으로", () => {
    const profile = toMyProfile({ preferredLanguage: "zh", displayCurrency: "EUR" });

    expect(profile.language).toBe("ko");
    expect(profile.currency).toBe("KRW");
    expect(profile.artistApply.status).toBe("none");
  });
});

describe("toMyActivity", () => {
  it("수요조사로 열린 제안은 수요조사 ID 로 이동한다", () => {
    const proposal = toMyProposal({
      proposalId: 7,
      status: "OPENED_AS_SURVEY",
      surveyId: 11,
      projectId: 22,
      goodsType: "ACRYLIC_STAND",
      createdAt: "2026-11-02T20:00:00",
    });

    expect(proposal).toMatchObject({
      id: "7",
      status: "survey",
      targetId: "11",
      goodsLabel: "아크릴 스탠드",
      sentAt: "11.02",
    });
  });

  it("공동제작으로 열린 응답은 프로젝트 ID 를 가진다", () => {
    const response = toMySurveyResponse({
      surveyId: 3,
      status: "OPENED_AS_PROJECT",
      surveyType: "ENCORE",
      projectId: 9,
      closed: true,
    });

    expect(response).toMatchObject({
      status: "coproduction",
      kindLabel: "앵콜 수요조사",
      targetId: "9",
      closed: true,
    });
  });
});

describe("toAppNotification", () => {
  const now = new Date("2026-11-26T23:00:00+09:00");

  it("오늘 알림은 몇 분·시간 전으로 표시한다", () => {
    const item = toAppNotification(
      { notificationId: 1, title: "결제가 시작됐어요", createdAt: "2026-11-26T22:30:00" },
      now,
    );

    expect(item).toMatchObject({ id: 1, section: "today", read: false });
    expect(notificationTimeLabel(item.createdAt, now)).toBe("30분 전");
  });

  it("지난 알림은 날짜로, isRead 로 읽음 여부를 읽는다", () => {
    const item = toAppNotification(
      { notificationId: 2, createdAt: "2026-11-20T20:00:00", isRead: true },
      now,
    );

    expect(item).toMatchObject({ section: "earlier", read: true });
    expect(notificationTimeLabel(item.createdAt, now)).toBe("11월 20일");
  });

  it("시간 표시는 매퍼가 아니라 넘긴 언어로 만든다 (#135)", () => {
    const item = toAppNotification(
      { notificationId: 3, createdAt: "2026-11-26T22:30:00" },
      now,
    );
    expect(item.createdAt).toBe("2026-11-26T22:30:00");
    expect(notificationTimeLabel(item.createdAt, now, "ja")).toBe("30分前");
    expect(notificationTimeLabel(item.createdAt, now, "en")).toBe("30 min ago");
    expect(notificationTimeLabel("2026-11-20T20:00:00", now, "ja")).toBe("11月20日");
    expect(notificationTimeLabel(undefined, now, "ja")).toBe("");
  });

  it("유형 라벨과 누르면 갈 곳을 만든다", () => {
    const item = toAppNotification(
      {
        notificationId: 9003,
        type: "PAYMENT_REQUEST",
        body: null,
        target: { type: "PARTICIPATION", id: 1019 },
        createdAt: "2026-11-26T20:00:00",
      },
      now,
    );

    expect(item).toMatchObject({ category: "결제 요청", body: "", read: false });
    expect(notificationHref(item.target)).toEqual({
      pathname: "/tickets/[ticketId]",
      params: { ticketId: "1019" },
    });
    expect(notificationHref({ type: "SUPPORT_INQUIRY", id: "1" })).toBeUndefined();
    expect(notificationHref(undefined)).toBeUndefined();
  });

  it("출항 알림은 내 뱃표로 간다", () => {
    const item = toAppNotification(
      {
        notificationId: 9004,
        type: "PROJECT_DEPARTED",
        target: { type: "PARTICIPATION", id: 1020 },
        createdAt: "2026-11-26T20:00:00",
      },
      now,
    );

    expect(item.category).toBe("출항");
    expect(notificationHref(item.target)).toEqual({
      pathname: "/tickets/[ticketId]",
      params: { ticketId: "1020" },
    });
  });
});

describe("프로필 편집 저장 요청", () => {
  const saved = { nickname: "나루터지기", age: "20대" as const, photo: "https://cdn/a.jpg" };
  const upload = async () => 77;

  it("바뀐 값만 보낸다", async () => {
    await expect(
      toProfileRequest({ ...saved, nickname: "나루 탐험가" }, saved, upload),
    ).resolves.toEqual({
      nickname: "나루 탐험가",
    });
    await expect(toProfileRequest({ ...saved, age: "30대" }, saved, upload)).resolves.toEqual({
      ageGroup: "THIRTIES",
    });
    await expect(toProfileRequest(saved, saved, upload)).resolves.toEqual({});
    await expect(
      toProfileRequest({ ...saved, photo: "file:///new.jpg" }, saved, upload),
    ).resolves.toEqual({ profileImageFileId: 77 });
  });
});

describe("약관 및 정책 목록", () => {
  it("본문이 있는 볼 수 있는 약관만 보여 준다", () => {
    expect(
      toPolicyTerms([
        { termsId: "SERVICE_TERMS", title: "서비스 이용약관", canView: true, content: "본문" },
        {
          termsId: "AGE_OVER14",
          title: "만 14세 이상입니다",
          canView: false,
          content: null as never,
        },
        { termsId: "EMPTY", title: "빈 약관", canView: true, content: " " },
      ]),
    ).toEqual([{ id: "SERVICE_TERMS", title: "서비스 이용약관", body: "본문" }]);
  });
});
