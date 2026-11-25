# JOGAKBO FE

Expo SDK 58 · React Native 0.88 · TypeScript strict

## 시작

```bash
nvm use
npm install
cp .env.example .env
npm run ios
npm run android
npx expo start
```

## 폴더 구조

```
src/
  app/                    Expo Router 라우트, screens를 불러와 조립만 한다
  screens/<PageName>/     페이지 단위 화면
  features/<feature>/
    components/
    hooks/
    api/
    store/
    types.ts
  shared/
    api/                  client(axios·토큰 재발급), queryClient, pagination, apiError
      generated/          Orval 생성 코드 (직접 수정 금지, npm run api:gen)
    components/ui/
    hooks/
    lib/                  storage, firebase, notifications, payment, env
    constants/
    theme/
    types/
```

## 에셋 규칙

```
assets/
  fonts/                  Noto Sans KR (KS X 1001 2,350자 서브셋, Regular·Medium·Bold)
  icons/
    common/               여러 탭에서 쓰는 아이콘 (하단 탭, 로고, 인증 배지 …)
    <page>/               그 페이지에서만 쓰는 아이콘 (main = 조각보 탭, made = 나루터 …)
      <screen>/           그 화면에서만 쓰는 아이콘
  images/
    common/
      mock/               서버 연결 전 임시 사진 (artists, goods, artworks)
    <page>/<screen>/      화면 전용 일러스트
```

- 직접 그린 아이콘은 Figma에서 SVG로 받아 컴포넌트로 import 한다. 색을 바꿔야 하는 아이콘은 fill을 `currentColor`로 바꿔 둔다.
- Lucide 아이콘은 `lucide-react-native`로 쓴다.
- 사진·일러스트는 3배수 WebP로 넣는다.
- 파일 이름은 Figma 레이어 이름 기준 kebab-case 영문.

## 컨벤션

- 경로 별칭 `@/` = `src/`
- 컴포넌트·화면 PascalCase, 훅 `useXxx`, 스토어 `xxxStore`, API 파일 `xxxApi`
- 서버 상태 TanStack Query, 클라이언트 상태 Zustand(persist는 `zustandStorage`)
- 스타일 NativeWind, 색은 `tailwind.config.js`의 ink · sub · navy · tint · line · terra
- 네이티브 패키지는 `npx expo install`로 설치

## API 연결

- 서버 명세: https://api.timeto.asia/swagger-ui/index.html
- `npm run api:gen` 으로 Swagger에서 타입·요청 함수·React Query 훅을 `src/shared/api/generated`에 다시 만든다. 서버 명세가 바뀌면 이것만 돌리고 결과를 커밋한다.
- 새 API가 생기면 `orval.config.ts`의 `OPERATION_NAMES`에 이름을 먼저 정한다 (없으면 생성이 멈춘다).
- 응답 껍데기 `{ success, code, message, data }`는 `apiClient`가 벗겨 `data`만 돌려준다. 실패는 모두 `ApiError`(status·code·message·retryAfterSeconds)로 던진다.
- 401이 오면 리프레시 토큰으로 한 번만 재발급하고 실패한 요청을 다시 보낸다. 서버는 재발급마다 리프레시 토큰도 바꾸고(액세스 30분·리프레시 14일), 이미 쓴 토큰을 다시 보내면 세션을 끊는다(`AUTH401_05`). 재발급이 400·401·403으로 실패하면 로그아웃 후 로그인 화면으로 이동하고, 네트워크·서버 오류면 토큰을 그대로 둔다.
- 목록은 `useXxxInfinite(params, { query: pageInfiniteOptions })` + `flattenPages`로 쓴다. page는 0부터, size는 1~100이다.
- 데이터를 바꾼 뒤에는 `invalidateApi("/api/v1/projects")`처럼 경로 기준으로 관련 캐시만 다시 불러온다.
- 캐시 유지 시간은 `STALE_TIME`(short 15초 · default 1분 · long 5분 · static 1시간) 중에서 고른다.
- 서버 시각은 시간대 없는 KST라 `parseServerDate`로 읽는다.

## 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run ios` / `npm run android` | 개발 빌드 |
| `npm start` | Metro 실행 |
| `npm run typecheck` | 타입 검사 |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Jest |
| `npm run doctor` | expo-doctor |
| `npm run api:gen` | Swagger → API 코드 생성 |

## Firebase

`firebase/google-services.json`, `firebase/GoogleService-Info.plist`를 넣으면 `app.config.ts`가 자동으로 FCM 플러그인을 켠다. 두 파일은 git에 올리지 않는다.
