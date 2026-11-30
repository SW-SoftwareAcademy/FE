import { nicknameError } from "@/features/auth/lib/validators";
import { setAppLanguage, tr } from "@/shared/i18n";
import enMy from "@/shared/i18n/locales/en/my.json";
import jaMy from "@/shared/i18n/locales/ja/my.json";

describe("다국어 · 마이페이지와 계정 화면", () => {
  afterEach(() => setAppLanguage("ko"));

  it("영어 · 일본어 my 사전 키가 같다", () => {
    expect(Object.keys(enMy).sort()).toEqual(Object.keys(jaMy).sort());
  });

  it("빈 번역이 없다", () => {
    for (const dictionary of [enMy, jaMy]) {
      for (const value of Object.values(dictionary)) expect(value.trim()).not.toBe("");
    }
  });

  it("숫자가 섞인 문장을 지금 언어로 바꾼다", async () => {
    expect(nicknameError("a")).toBe("2~10자로 입력해 주세요");
    await setAppLanguage("en");
    expect(nicknameError("a")).toBe("Please enter 2–10 characters");
    await setAppLanguage("ja");
    expect(tr("{{year}}년 {{month}}월 가입", { year: 2026, month: 11 })).toBe("2026年11月登録");
  });
});
