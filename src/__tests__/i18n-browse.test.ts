import { setAppLanguage, tr } from "@/shared/i18n";
import enBrowse from "@/shared/i18n/locales/en/browse.json";
import jaBrowse from "@/shared/i18n/locales/ja/browse.json";

const PLACEHOLDER = /\{\{\w+\}\}/g;
const placeholders = (text: string) => (text.match(PLACEHOLDER) ?? []).sort();

describe("다국어 · 둘러보기 사전", () => {
  afterEach(() => setAppLanguage("ko"));

  it("영어 · 일본어 키가 같다", () => {
    expect(Object.keys(enBrowse).sort()).toEqual(Object.keys(jaBrowse).sort());
  });

  it("빈 번역이 없고 {{변수}}가 원문과 같다", () => {
    for (const dictionary of [enBrowse, jaBrowse] as Record<string, string>[]) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(value.trim()).not.toBe("");
        expect(placeholders(value)).toEqual(placeholders(key));
      }
    }
  });

  it("한국어는 원문 그대로, 영어 · 일본어는 번역해서 보여 준다", async () => {
    expect(tr("{{n}}일 남음", { n: 3 })).toBe("3일 남음");
    await setAppLanguage("en");
    expect(tr("{{n}}일 남음", { n: 3 })).toBe("3 days left");
    await setAppLanguage("ja");
    expect(tr("{{n}}일 남음", { n: 3 })).toBe("残り3日");
  });
});
