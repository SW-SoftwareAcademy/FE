import { daysLeftUntil } from "@/features/coproduction/lib/deadline";
import { canShipToMe, currentLocation } from "@/features/coproduction/lib/status";
import type { CoproductionDetail, ShippingCountry } from "@/features/coproduction/types";
import { daysLeft } from "@/features/artistSurvey/lib/surveyResult";
import { toDaysLeft } from "@/features/ticket/lib/ticketDate";
import { toSurvey } from "@/features/survey/lib/mappers";
import { setAppLanguage } from "@/shared/i18n";
import { countryName, rememberCountryNames } from "@/shared/lib/countryName";
import { daysUntil } from "@/shared/lib/deadline";
import { formatRelativeTime } from "@/shared/lib/format";

describe("#108 D-day 공통 계산", () => {
  // 같은 마감을 프로필(daysUntil) · 수요조사 상세(daysLeftUntil) · 작가 관리(daysLeft) · 뱃표(toDaysLeft)가 같게 센다
  it("시각이 다른 날 안에서 화면마다 같은 D-day", () => {
    const deadline = "2026-12-20T23:59:59";
    const now = new Date("2026-11-26T10:00:00+09:00");
    expect(daysUntil(deadline, now)).toBe(24);
    expect(daysLeftUntil(deadline, now)).toBe(24);
    expect(daysLeft(deadline, now)).toBe(24);
    expect(toDaysLeft(deadline, now)).toBe(24);
  });

  it("기기 시간대와 상관없이 KST 달력 날짜로 센다", () => {
    // KST 11/27 08:00 = UTC 11/26 23:00
    const now = new Date("2026-11-26T23:00:00Z");
    expect(daysLeftUntil("2026-11-30", now)).toBe(3);
    expect(daysLeftUntil("2026-11-27T09:00:00", now)).toBe(0);
  });
});

describe("#109·222·238 나라 이름 공통 변환", () => {
  afterEach(() => setAppLanguage("ko"));

  it("서버 목록을 받기 전에도 한국을 코드(KR)로 두지 않는다", async () => {
    expect(countryName("KR")).toBe("한국");
    expect(countryName("JP")).toBe("일본");
    await setAppLanguage("ja");
    expect(countryName("KR")).toBe("韓国");
  });

  it("서버 국가 목록(lang별) 이름을 쓴다", () => {
    rememberCountryNames("en", [
      { countryCode: "KR", name: "South Korea" },
      { countryCode: "JP", name: "Japan" },
    ]);
    expect(countryName("KR", "en")).toBe("South Korea");
    expect(countryName("ZZ", "en")).toBe("ZZ");
  });

  it("수요조사 나라별 응답에 한국도 이름으로", () => {
    const survey = toSurvey({
      surveyId: 1,
      status: "OPEN",
      countryResponses: [
        { countryCode: "KR", quantity: 3, isMyCountry: false },
        { countryCode: "JP", quantity: 2, isMyCountry: true },
      ],
    });
    expect(survey.countryResponses.map((country) => country.label)).toEqual(["한국", "일본"]);
  });
});

describe("#91 도착 가능 나라 안내", () => {
  const countries = (codes: string[], mine?: string): ShippingCountry[] =>
    codes.map(
      (code) => ({ code, label: code, isMine: code === mine }) as unknown as ShippingCountry,
    );
  const item = (
    shippingCountries: ShippingCountry[],
    shippableToMe?: boolean,
  ): Pick<CoproductionDetail, "shippableToMe" | "shippingCountries"> => ({
    shippableToMe,
    shippingCountries,
  });

  it("내 위치가 도착 가능 목록에 있으면 갈 수 있다 (서버 플래그와 엇갈려도 목록 기준)", () => {
    const detail = item(countries(["JP", "PH", "US"]), false);
    const location = currentLocation(detail, "JP");
    expect(location).toBe("JP");
    expect(canShipToMe(detail, location)).toBe(true);
  });

  it("목록에 없는 나라(한국)는 코드를 다른 나라로 바꾸지 않고 막는다", () => {
    const detail = item(countries(["JP", "PH", "US"]));
    const location = currentLocation(detail, "KR");
    expect(location).toBe("KR");
    expect(canShipToMe(detail, location)).toBe(false);
  });

  it("서버가 표시한 내 나라를 현재 위치로 쓴다", () => {
    const detail = item(countries(["JP", "US"], "US"));
    expect(currentLocation(detail, "JP")).toBe("US");
  });
});

describe("#135 상대 시간 다국어", () => {
  afterEach(() => setAppLanguage("ko"));

  it("지금 언어로 '5일 전'을 만든다", async () => {
    const now = new Date("2026-11-26T12:00:00+09:00");
    expect(formatRelativeTime("2026-11-21T12:00:00", now)).toBe("5일 전");
    expect(formatRelativeTime("2026-11-21T12:00:00", now, "ja")).toBe("5日前");
    await setAppLanguage("en");
    expect(formatRelativeTime("2026-11-26T11:30:00", now)).toBe("30 min ago");
  });
});
