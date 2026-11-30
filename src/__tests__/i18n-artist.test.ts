import { toCooldownError } from "@/features/artistHome/lib/reminderError";
import { remainingLabel } from "@/features/artistMode/lib/serverMap";
import { ApiError } from "@/shared/api/apiError";
import { setAppLanguage } from "@/shared/i18n";
import enArtist from "@/shared/i18n/locales/en/artist.json";
import jaArtist from "@/shared/i18n/locales/ja/artist.json";

const placeholders = (value: string) => (value.match(/\{\{\w+\}\}/g) ?? []).sort();

describe("다국어 · 작가 모드 사전", () => {
  afterEach(() => setAppLanguage("ko"));

  it("영어 · 일본어 키가 같다", () => {
    expect(Object.keys(enArtist).sort()).toEqual(Object.keys(jaArtist).sort());
  });

  it("빈 번역이 없고 {{변수}}가 원문과 같다", () => {
    for (const dict of [enArtist, jaArtist] as Record<string, string>[]) {
      for (const [key, value] of Object.entries(dict)) {
        expect(value.trim()).not.toBe("");
        expect(placeholders(value)).toEqual(placeholders(key));
      }
    }
  });

  it("화면 밖 문구도 지금 언어로 바뀐다", async () => {
    const cooldown = new ApiError({ status: 429, code: "PROJECT429_50", message: "" });
    const past = new Date(Date.now() - 60 * 1000).toISOString();
    expect((toCooldownError(cooldown) as ApiError).message).toContain("잠시 뒤");
    expect(remainingLabel(past)).toBe("마감됨");
    await setAppLanguage("en");
    expect(remainingLabel(past)).toBe("Closed");
    await setAppLanguage("ja");
    expect((toCooldownError(cooldown) as ApiError).message).toContain("しばらく後に");
  });
});
