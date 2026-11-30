import { setAppLanguage, tr } from "@/shared/i18n";
import enTicket from "@/shared/i18n/locales/en/ticket.json";
import jaTicket from "@/shared/i18n/locales/ja/ticket.json";
import { toRemainingLabel } from "@/features/ticket/lib/ticketDate";

describe("다국어 · 뱃표 · 결제 · 지갑", () => {
  afterEach(() => setAppLanguage("ko"));

  it("영어 · 일본어 뱃표 사전 키가 같다", () => {
    expect(Object.keys(enTicket).sort()).toEqual(Object.keys(jaTicket).sort());
  });

  it("빈 번역이 없다", () => {
    const values = [...Object.values(enTicket), ...Object.values(jaTicket)];
    expect(values.every((value) => typeof value === "string" && value.trim().length > 0)).toBe(
      true,
    );
  });

  it("숫자가 섞인 문장을 지금 언어로 바꾼다", async () => {
    const now = new Date("2026-11-20T00:00:00");
    expect(toRemainingLabel("2026-11-22T14:00:00", now)).toBe("2일 14시간");
    await setAppLanguage("en");
    expect(toRemainingLabel("2026-11-22T14:00:00", now)).toBe("2d 14h");
    expect(tr("대기 {{n}}번이에요", { n: 3 })).toBe("You're #3 on the waitlist");
    await setAppLanguage("ja");
    expect(tr("{{n}}개", { n: 2 })).toBe("2個");
  });
});
