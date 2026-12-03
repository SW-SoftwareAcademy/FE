import { toArtistProfileView } from "@/features/artistProfile/api/artistProfileMapper";
import { toCoproductionDetail, toInquiry } from "@/features/coproduction/lib/mappers";
import { toSurvey } from "@/features/survey/lib/mappers";
import { acceptsLangParam } from "@/shared/api/langParam";
import type {
  ArtistProfileResponse,
  ProjectDetailResponse,
  ProjectInquiryItem,
  SurveyDetail,
  TranslationBlock,
} from "@/shared/api/generated/model";
import { isMachineTranslated, originalOf, translated } from "@/shared/lib/translation";

const done = (fields: Record<string, string>): TranslationBlock => ({
  language: "en",
  status: "DONE",
  machineTranslated: true,
  sourceLanguage: "ko",
  fields,
});

describe("작성 글 번역 도우미", () => {
  it("DONE 이고 번역문이 있으면 번역문, 빠진 칸은 원문", () => {
    const block = done({ title: "Moon mirror", kStory: "  " });

    expect(translated(block, "title", "달빛 손거울")).toBe("Moon mirror");
    expect(translated(block, "kStory", "이야기")).toBe("이야기");
    expect(translated(block, "goodsSize", undefined)).toBeUndefined();
  });

  it("PENDING · NOT_NEEDED · UNAVAILABLE · 블록 없음은 원문", () => {
    for (const status of ["PENDING", "NOT_NEEDED", "UNAVAILABLE"] as const) {
      const block: TranslationBlock = { status, fields: { title: "Moon mirror" } };
      expect(translated(block, "title", "달빛 손거울")).toBe("달빛 손거울");
      expect(isMachineTranslated(block, ["title"])).toBe(false);
    }
    expect(translated(undefined, "title", "달빛 손거울")).toBe("달빛 손거울");
  });

  it("보여 줄 칸 중 하나라도 기계 번역됐는지와 원문 보기용 원문", () => {
    const block = done({ content: "Hello" });

    expect(isMachineTranslated(block, ["title", "content"])).toBe(true);
    expect(isMachineTranslated(block, ["title"])).toBe(false);
    expect(isMachineTranslated({ ...block, machineTranslated: false }, ["content"])).toBe(false);
    expect(originalOf(block, "content", "안녕하세요")).toBe("안녕하세요");
    expect(originalOf(block, "title", "제목")).toBeUndefined();
  });
});

describe("lang 을 붙이는 경로", () => {
  it("명세의 조회 경로에만 붙인다", () => {
    expect(acceptsLangParam("get", "/api/v1/projects")).toBe(true);
    expect(acceptsLangParam("get", "/api/v1/projects/12?page=0")).toBe(true);
    expect(acceptsLangParam("GET", "/api/v1/projects/inquiries/me")).toBe(true);
    expect(acceptsLangParam(undefined, "/api/v1/artists/7/reviews")).toBe(true);
    expect(acceptsLangParam("get", "/api/v1/artists/me/settlements/3")).toBe(true);
    expect(acceptsLangParam("get", "https://api.example.com/api/v1/posts/feed")).toBe(true);
  });

  it("다른 경로 · 쓰기 요청 · 내 정보에는 붙이지 않는다", () => {
    expect(acceptsLangParam("post", "/api/v1/projects")).toBe(false);
    expect(acceptsLangParam("get", "/api/v1/members/me")).toBe(false);
    expect(acceptsLangParam("get", "/api/v1/artists/me")).toBe(false);
    expect(acceptsLangParam("get", "/api/v1/projects/12/quote")).toBe(false);
    expect(acceptsLangParam("get", "/api/v1/notifications")).toBe(false);
    expect(acceptsLangParam("get", "/api/v1/surveys/me")).toBe(false);
    expect(acceptsLangParam("get", undefined)).toBe(false);
  });
});

describe("번역 매퍼", () => {
  it("공동제작 상세: 제목 · K-Story 는 번역문, 사양은 번역문만, 이야기 원문은 따로", () => {
    const detail: ProjectDetailResponse = {
      projectId: 1,
      status: "RECRUITING",
      title: "달빛 손거울",
      kStory: "달을 담은 거울",
      goodsInfo: { summary: "손거울", size: "8cm", material: "아크릴" },
      translation: done({
        title: "Moon mirror",
        kStory: "A mirror holding the moon",
        goodsSize: "8 cm",
        goodsMaterial: "Acrylic",
      }),
    };
    const item = toCoproductionDetail(detail);

    expect(item.title).toBe("Moon mirror");
    expect(item.kStory.body).toBe("A mirror holding the moon");
    expect(item.kStory.bodyOriginal).toBe("달을 담은 거울");
    expect(item.goodsSummary).toBe("손거울");
    expect(item.goodsInfo.map((row) => row.value)).toEqual(["8 cm", "Acrylic"]);
  });

  it("공동제작 상세: 번역 대기면 원문 그대로이고 원문 보기 없음", () => {
    const item = toCoproductionDetail({
      title: "달빛 손거울",
      kStory: "달을 담은 거울",
      translation: { status: "PENDING", fields: {} },
    });

    expect(item.title).toBe("달빛 손거울");
    expect(item.kStory.body).toBe("달을 담은 거울");
    expect(item.kStory.bodyOriginal).toBeUndefined();
  });

  it("문의: 질문 · 작가 답변을 번역하고 원문을 따로 둔다", () => {
    const inquiry: ProjectInquiryItem = {
      inquiryId: 3,
      status: "ANSWERED",
      content: "언제 와요?",
      answer: { content: "다음 주요" } as ProjectInquiryItem["answer"],
      translation: done({ content: "When?", answerContent: "Next week" }),
    };
    const item = toInquiry(inquiry, "하늘조각");

    expect(item.question).toBe("When?");
    expect(item.questionOriginal).toBe("언제 와요?");
    expect(item.answer?.text).toBe("Next week");
    expect(item.answer?.textOriginal).toBe("다음 주요");
  });

  it("수요조사 상세: 사양 · 배송 문구는 번역문만, 작가의 말은 원문도", () => {
    const detail: SurveyDetail = {
      surveyId: 5,
      status: "CANCELLED",
      title: "노리개 키링",
      spec: { description: "5cm 키링", shipNote: "포장 포함" },
      result: { artistMessage: "다음에 다시 열게요" },
      translation: done({
        title: "Norigae keyring",
        specDescription: "5 cm keyring",
        shipNote: "Packaging included",
        artistMessage: "I will open it again",
      }),
    };
    const survey = toSurvey(detail);

    expect(survey.title).toBe("Norigae keyring");
    expect(survey.specs.find((row) => row.label === "사양")?.value).toBe("5 cm keyring");
    expect(survey.specs.find((row) => row.label === "도착 가능 나라")?.value).toBe(
      "Packaging included",
    );
    expect(survey.artistMessage).toBe("I will open it again");
    expect(survey.artistMessageOriginal).toBe("다음에 다시 열게요");
  });

  it("작가 프로필: 소개 · 세계관 · 캐릭터 설명(순번 키)을 번역하고 이름은 그대로", () => {
    const dto: ArtistProfileResponse = {
      artistId: 7,
      name: "하늘조각",
      introduction: "안녕하세요",
      worldview: "바다 이야기",
      characters: [
        { name: "호랑이", description: "용감해요" },
        { name: "까치", description: "수다쟁이" },
      ],
      translation: done({
        introduction: "Hello",
        "characters.1.description": "Chatterbox",
      }),
    };
    const { artist, about } = toArtistProfileView(dto);

    expect(artist.bio).toBe("Hello");
    expect(about.introductionOriginal).toBe("안녕하세요");
    expect(about.worldview).toBe("바다 이야기");
    expect(about.worldviewOriginal).toBeUndefined();
    expect(about.keywords).toEqual([
      { title: "호랑이", description: "용감해요", descriptionOriginal: undefined },
      { title: "까치", description: "Chatterbox", descriptionOriginal: "수다쟁이" },
    ]);
  });
});
