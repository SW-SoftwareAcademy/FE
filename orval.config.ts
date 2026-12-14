import { defineConfig } from "orval";

// 서버 Swagger 명세에서 타입·요청 함수·React Query 훅을 생성한다 (npm run api:gen)
const SPEC_URL = "https://api.timeto.asia/v3/api-docs";

// 앱에서 부르지 않는 경로 (관리자 웹, 포트원 서버 웹훅, 바이너리 파일 응답)
const EXCLUDED_PATHS = [
  /^\/api\/v1\/admin\//,
  /^\/api\/v1\/auth\/admin\//,
  /^\/api\/v1\/payments\/webhook\//,
  /^\/api\/v1\/files\/\{storageKey\}$/,
  /^\/api\/v1\/artist-applications\/me\/portfolio-files\//,
  // Web3 안전결제는 시연 서버와 같은 인터페이스라 features/web3/api 의 web3Client 로 부른다
  /^\/api\/v1\/web3\//,
];

// 서버 operationId(list_7, detail_3 등)는 겹치지 않게 붙인 번호라 읽기 어려워 이름을 직접 정한다
const OPERATION_NAMES: Record<string, string> = {
  // 공통·파일
  "GET /api/v1/countries": "getCountries",
  "GET /api/v1/terms": "getTerms",
  "POST /api/v1/files": "uploadFile",

  // 인증
  "POST /api/v1/auth/login": "login",
  "POST /api/v1/auth/logout": "logout",
  "POST /api/v1/auth/tokens/refresh": "refreshToken",
  "POST /api/v1/auth/signup": "signUp",
  "GET /api/v1/auth/check-name": "checkName",
  "POST /api/v1/auth/email-verifications": "sendEmailVerification",
  "POST /api/v1/auth/email-verifications/confirm": "confirmEmailVerification",
  "POST /api/v1/auth/password-reset-requests": "requestPasswordReset",
  "POST /api/v1/auth/password-reset-tokens/verify": "verifyPasswordResetToken",
  "POST /api/v1/auth/password-resets": "resetPassword",
  "POST /api/v1/auth/google": "googleLogin",
  "POST /api/v1/auth/google/signup": "googleSignup",
  "POST /api/v1/auth/google/signup/cancel": "cancelGoogleSignup",

  // 공동제작
  "GET /api/v1/projects": "getProjects",
  "POST /api/v1/projects": "createProject",
  "GET /api/v1/projects/{projectId}": "getProject",
  "GET /api/v1/projects/{projectId}/quote": "getProjectQuote",
  "GET /api/v1/projects/{projectId}/inquiries": "getProjectInquiries",
  "POST /api/v1/projects/{projectId}/inquiries": "createProjectInquiry",
  "POST /api/v1/projects/{projectId}/shares": "recordProjectShare",
  "GET /api/v1/projects/inquiries/me": "getMyProjectInquiries",
  "GET /api/v1/projects/inquiries/{inquiryId}": "getMyProjectInquiry",
  "GET /api/v1/artists/me/inquiries": "getReceivedInquiries",
  "GET /api/v1/artists/me/inquiries/{inquiryId}": "getReceivedInquiry",
  "POST /api/v1/artists/me/inquiries/{inquiryId}/answer": "answerReceivedInquiry",
  "PUT /api/v1/projects/{projectId}/like": "likeProject",
  "DELETE /api/v1/projects/{projectId}/like": "unlikeProject",
  "POST /api/v1/projects/{projectId}/participations": "boardProject",
  "POST /api/v1/reports": "createReport",

  // 수요조사
  "GET /api/v1/surveys/{surveyId}": "getSurvey",
  "POST /api/v1/surveys": "createSurvey",
  "POST /api/v1/surveys/{surveyId}/cancellation": "cancelSurvey",
  "POST /api/v1/artists/me/surveys/{surveyId}/early-closure": "closeSurveyEarly",

  // 작가 기다리기 (입점 알림)
  "GET /api/v1/artist-waits": "getArtistWait",
  "PUT /api/v1/artist-waits": "waitArtist",
  "DELETE /api/v1/artist-waits": "unwaitArtist",
  "PUT /api/v1/surveys/{surveyId}/responses/me": "putMySurveyResponse",
  "DELETE /api/v1/surveys/{surveyId}/responses/me": "deleteMySurveyResponse",

  // 랭킹
  "GET /api/v1/rankings/projects": "getProjectRankings",
  "GET /api/v1/rankings/artists": "getArtistRankings",

  // 뱃표·결제
  "GET /api/v1/participations/me": "getMyParticipations",
  "GET /api/v1/participations/{participationId}": "getParticipation",
  "DELETE /api/v1/participations/{participationId}": "cancelParticipation",
  "POST /api/v1/participations/{participationId}/receipt": "confirmReceipt",
  "GET /api/v1/participations/{participationId}/payment": "getParticipationPayment",
  "POST /api/v1/participations/{participationId}/payment": "preparePayment",
  "PUT /api/v1/participations/{participationId}/refund-account": "submitRefundAccount",
  "POST /api/v1/payments/{paymentId}/complete": "completePayment",
  "GET /api/v1/participations/{participationId}/review": "getMyParticipationReview",
  "POST /api/v1/participations/{participationId}/review": "writeParticipationReview",
  "GET /api/v1/payments/{paymentId}/receipt": "getPaymentReceipt",

  // 작가 (팬 화면)
  "GET /api/v1/artists": "getArtists",
  "GET /api/v1/artists/{artistId}": "getArtist",
  "GET /api/v1/artists/{artistId}/posts": "getArtistPosts",
  "GET /api/v1/artists/{artistId}/reviews": "getArtistReviews",
  "GET /api/v1/artists/{artistId}/boats": "getArtistBoats",
  "PUT /api/v1/artists/{artistId}/follow": "followArtist",
  "DELETE /api/v1/artists/{artistId}/follow": "unfollowArtist",
  "PATCH /api/v1/artists/{artistId}/follow/notifications": "updateFollowNotifications",
  "POST /api/v1/artists/{artistId}/proposals": "sendGoodsProposal",
  "GET /api/v1/posts/feed": "getPostFeed",
  "GET /api/v1/posts/{postId}": "getPost",
  "PUT /api/v1/posts/{postId}/like": "likePost",
  "DELETE /api/v1/posts/{postId}/like": "unlikePost",
  "PUT /api/v1/reviews/{reviewId}/helpful": "markReviewHelpful",
  "DELETE /api/v1/reviews/{reviewId}/helpful": "unmarkReviewHelpful",

  // 마이페이지
  "GET /api/v1/members/me": "getMe",
  "PATCH /api/v1/members/me": "updateMyProfile",
  "PATCH /api/v1/members/me/locale": "updateMyLocale",
  "GET /api/v1/members/me/addresses": "getMyAddresses",
  "POST /api/v1/members/me/addresses": "createMyAddress",
  "PATCH /api/v1/members/me/addresses/{addressId}": "updateMyAddress",
  "DELETE /api/v1/members/me/addresses/{addressId}": "deleteMyAddress",
  "GET /api/v1/members/me/followings": "getMyFollowings",
  "GET /api/v1/members/me/proposals": "getMyProposals",
  "GET /api/v1/members/me/survey-responses": "getMySurveyResponses",
  "GET /api/v1/members/me/withdrawal-check": "checkWithdrawal",
  "POST /api/v1/members/me/withdrawal": "withdrawMember",
  "GET /api/v1/notifications": "getNotifications",
  "PATCH /api/v1/notifications/read": "readNotifications",
  "DELETE /api/v1/notifications": "deleteAllNotifications",
  "DELETE /api/v1/notifications/{notificationId}": "deleteNotification",
  "GET /api/v1/notifications/settings": "getNotificationSettings",
  "PATCH /api/v1/notifications/settings": "updateNotificationSettings",
  "PUT /api/v1/notifications/devices": "registerPushDevice",
  "GET /api/v1/support/faqs": "getFaqs",
  "GET /api/v1/support/inquiries/me": "getMySupportInquiries",
  "GET /api/v1/support/inquiries/{inquiryId}": "getMySupportInquiry",
  "POST /api/v1/support/inquiries": "createSupportInquiry",
  "GET /api/v1/artist-applications/me": "getMyArtistApplication",
  "POST /api/v1/artist-applications": "applyArtist",

  // 작가 모드
  "GET /api/v1/artists/me/dashboard": "getArtistDashboard",
  "PATCH /api/v1/artists/me": "updateMyArtistProfile",
  "GET /api/v1/artists/me/studio-items": "getMyStudioItems",
  "GET /api/v1/artists/me/projects/{projectId}": "getMyProject",
  "GET /api/v1/artists/me/projects/{projectId}/participations": "getMyProjectParticipants",
  "PATCH /api/v1/artists/me/projects/{projectId}/status": "changeMyProjectStatus",
  "PATCH /api/v1/artists/me/projects/{projectId}/shipping-date": "changeMyProjectShippingDate",
  "POST /api/v1/projects/{projectId}/payment-reminders": "sendPaymentReminder",
  "POST /api/v1/projects/{projectId}/countries/{countryCode}/shipment": "shipProjectCountry",
  "GET /api/v1/artists/me/surveys/{surveyId}": "getMySurvey",
  "GET /api/v1/artists/me/surveys/{surveyId}/responses": "getMySurveyRespondents",
  "GET /api/v1/artists/me/proposals": "getReceivedProposals",
  "GET /api/v1/artists/me/proposals/{proposalId}": "getReceivedProposal",
  "POST /api/v1/proposals/{proposalId}/decline": "declineProposal",
  "POST /api/v1/posts": "createPost",
  "GET /api/v1/artists/me/settlements": "getMySettlements",
  "GET /api/v1/artists/me/settlements/{settlementId}": "getMySettlement",
  "GET /api/v1/artists/me/payout-account": "getMyPayoutAccount",
  "PUT /api/v1/artists/me/payout-account": "saveMyPayoutAccount",
  "GET /api/v1/artists/me/identity-verification": "getMyIdentityVerification",
  "POST /api/v1/artists/me/identity-verifications": "startMyIdentityVerification",
  "POST /api/v1/artists/me/identity-verifications/{identityVerificationId}/complete": "completeMyIdentityVerification",
  // 조각비책 (A15~A19)
  "POST /api/v1/goods-analyses": "createGoodsAnalysis",
  "GET /api/v1/goods-analyses/{analysisId}": "getGoodsAnalysis",
  "PATCH /api/v1/goods-analyses/{analysisId}": "updateGoodsAnalysis",
  "POST /api/v1/goods-analyses/{analysisId}/analysis": "runGoodsAnalysis",
  "GET /api/v1/artists/me/goods-analyses": "getMyGoodsAnalyses",
};

// page 파라미터를 받는 목록 = 무한 스크롤 훅도 함께 생성
const PAGED_OPERATIONS = [
  "getProjects",
  "getProjectInquiries",
  "getMyParticipations",
  "getArtists",
  "getArtistPosts",
  "getArtistReviews",
  "getArtistBoats",
  "getPostFeed",
  "getMyFollowings",
  "getMyProposals",
  "getMySurveyResponses",
  "getNotifications",
  "getMySupportInquiries",
  "getMyStudioItems",
  "getMyProjectParticipants",
  "getMySurveyRespondents",
  "getReceivedProposals",
  "getMySettlements",
  "getMyGoodsAnalyses",
  "getMyProjectInquiries",
  "getReceivedInquiries",
];

type Schema = { $ref?: string; properties?: Record<string, Schema> };
type Operation = {
  operationId?: string;
  security?: unknown;
  responses?: Record<
    string,
    { description?: string; content?: Record<string, { schema?: Schema }> }
  >;
};
type Spec = {
  paths: Record<string, Record<string, Operation>>;
  security?: unknown;
  components: { schemas: Record<string, Schema>; securitySchemes?: unknown };
};

const BASE_RESPONSE_PREFIX = "#/components/schemas/BaseResponse";

// 응답 껍데기 { success, code, message, data } 를 벗긴 data 스키마 (Void 면 본문 없음)
const unwrapSchema = (spec: Spec, schema?: Schema) => {
  if (!schema?.$ref?.startsWith(BASE_RESPONSE_PREFIX)) return schema;
  const name = schema.$ref.split("/").pop() as string;
  const data = spec.components.schemas[name]?.properties?.data;

  return data && Object.keys(data).length > 0 ? data : undefined;
};

// 남은 경로에서 실제로 쓰는 스키마만 남긴다 (관리자 전용 모델 제외)
const pickReferencedSchemas = (spec: Spec) => {
  const used = new Set<string>();
  const visit = (node: unknown) => {
    const text = JSON.stringify(node);
    for (const [, name] of text.matchAll(/"#\/components\/schemas\/([^"]+)"/g)) {
      if (used.has(name)) continue;
      used.add(name);
      visit(spec.components.schemas[name]);
    }
  };
  visit(spec.paths);

  return Object.fromEntries(
    Object.entries(spec.components.schemas).filter(([name]) => used.has(name)),
  );
};

const transformSpec = (input: unknown) => {
  const spec = input as Spec;
  const paths: Spec["paths"] = {};

  for (const [path, operations] of Object.entries(spec.paths)) {
    if (EXCLUDED_PATHS.some((pattern) => pattern.test(path))) continue;

    for (const [verb, operation] of Object.entries(operations)) {
      const key = `${verb.toUpperCase()} ${path}`;
      const name = OPERATION_NAMES[key];
      if (!name) throw new Error(`orval.config.ts OPERATION_NAMES 에 이름이 없는 API: ${key}`);
      operation.operationId = name;

      // 에러 응답은 ApiError 하나로 다루므로 성공 응답만 남긴다
      const success = Object.entries(operation.responses ?? {}).find(([code]) =>
        code.startsWith("2"),
      );
      const [code, response] = success ?? ["200", { description: "OK" }];
      // application/json(예시만)·*/*(스키마) 처럼 여러 개면 스키마가 있는 쪽을 쓴다
      const content = Object.values(response.content ?? {}).find((media) => media.schema);
      const schema = unwrapSchema(spec, content?.schema);
      operation.responses = {
        [code]: {
          description: response.description ?? "OK",
          ...(schema && { content: { "application/json": { schema } } }),
        },
      };
    }

    paths[path] = operations;
  }

  spec.paths = paths;
  spec.components.schemas = pickReferencedSchemas(spec);

  // 보안 스키마 이름에 공백이 있어 OpenAPI 키 규칙에 맞게 바꾼다 (토큰은 axios 인터셉터가 붙임)
  delete spec.components.securitySchemes;
  delete spec.security;
  for (const operations of Object.values(spec.paths)) {
    for (const operation of Object.values(operations)) delete operation.security;
  }

  return spec as never;
};

export default defineConfig({
  jogakbo: {
    input: {
      target: SPEC_URL,
      override: { transformer: transformSpec },
    },
    output: {
      mode: "tags-split",
      target: "src/shared/api/generated",
      schemas: "src/shared/api/generated/model",
      client: "react-query",
      httpClient: "axios",
      clean: true,
      formatter: "prettier",
      override: {
        mutator: { path: "src/shared/api/client.ts", name: "apiClient" },
        query: {
          version: 5,
          signal: true,
          shouldExportKeys: true,
        },
        operations: Object.fromEntries(
          PAGED_OPERATIONS.map((name) => [
            name,
            { query: { useQuery: true, useInfinite: true, useInfiniteQueryParam: "page" } },
          ]),
        ),
      },
    },
  },
});
