import { toSignupTerms } from "@/features/auth/lib/terms";

describe("작가 약관 (서버 ARTIST 그룹)", () => {
  const server = [
    {
      termsId: "ARTIST_SERVICE",
      title: "작가 서비스 이용약관",
      required: true,
      canView: true,
      content: "본문",
    },
    {
      termsId: "ARTIST_PRIVACY",
      title: "작가 개인정보 수집·이용 동의",
      required: true,
      canView: false,
    },
    { title: "ID 없는 약관은 빼요", required: true },
  ];

  it("서버 약관 ID · 제목 · 필수 여부 · 본문을 그대로 쓴다 (하드코딩 없음)", () => {
    expect(toSignupTerms(server, true)).toEqual([
      {
        key: "ARTIST_SERVICE",
        label: "[필수] 작가 서비스 이용약관",
        required: true,
        note: undefined,
        body: "본문",
        server: true,
      },
      {
        key: "ARTIST_PRIVACY",
        label: "[필수] 작가 개인정보 수집·이용 동의",
        required: true,
        note: undefined,
        body: undefined,
        server: true,
      },
    ]);
  });

  it("가입 화면에서는 작가 약관을 보여 주기만 하고 가입 요청에는 보내지 않는다", () => {
    expect(toSignupTerms(server, false).every((term) => !term.server)).toBe(true);
  });
});
