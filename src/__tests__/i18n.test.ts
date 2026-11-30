import { pickLanguage, setAppLanguage, toAppLanguage, tr, translateText } from "@/shared/i18n";
import enCommon from "@/shared/i18n/locales/en/common.json";
import jaCommon from "@/shared/i18n/locales/ja/common.json";

describe("다국어", () => {
  afterEach(() => setAppLanguage("ko"));

  it("회원 언어 → 앱 언어 (필리핀어는 영어)", () => {
    expect(toAppLanguage("ja-JP")).toBe("ja");
    expect(toAppLanguage("fil")).toBe("en");
    expect(toAppLanguage("zh")).toBeUndefined();
    expect(pickLanguage({ isLoggedIn: true, memberLanguage: "en", device: "ja" })).toBe("en");
    expect(pickLanguage({ isLoggedIn: false, memberLanguage: "en", device: "ja" })).toBe("ja");
  });

  it("한국어 원문을 키로 번역하고 없으면 원문 그대로", async () => {
    expect(translateText("마이페이지")).toBe("마이페이지");
    await setAppLanguage("en");
    expect(translateText("마이페이지")).toBe("My Page");
    expect(translateText("사전에 없는 문구")).toBe("사전에 없는 문구");
    expect(tr("{{n}}분 전", { n: 5 })).toBe("5 min ago");
    await setAppLanguage("ja");
    expect(translateText("일본")).toBe("日本");
  });

  it("영어 · 일본어 공통 사전 키가 같다", () => {
    expect(Object.keys(enCommon).sort()).toEqual(Object.keys(jaCommon).sort());
  });
});

describe("다국어 문맥 구분", () => {
  afterEach(() => setAppLanguage("ko"));

  it("'선택'은 입력 칸 표시(선택 입력)와 버튼(고르기)을 나눈다", async () => {
    expect(tr("선택", { context: "action" })).toBe("선택");
    await setAppLanguage("en");
    expect(tr("선택")).toBe("Optional");
    expect(tr("선택", { context: "action" })).toBe("Select");
  });
});
