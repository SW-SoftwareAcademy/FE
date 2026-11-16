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
    components/ui/
    hooks/
    lib/                  axiosInstance, queryClient, storage, firebase, notifications, payment, env
    constants/
    theme/
    types/
```

## 컨벤션

- 경로 별칭 `@/` = `src/`
- 컴포넌트·화면 PascalCase, 훅 `useXxx`, 스토어 `xxxStore`, API 파일 `xxxApi`
- 서버 상태 TanStack Query, 클라이언트 상태 Zustand(persist는 `zustandStorage`)
- 스타일 NativeWind, 색은 `tailwind.config.js`의 ink · sub · navy · tint · line · terra
- 네이티브 패키지는 `npx expo install`로 설치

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

## Firebase

`firebase/google-services.json`, `firebase/GoogleService-Info.plist`를 넣으면 `app.config.ts`가 자동으로 FCM 플러그인을 켠다. 두 파일은 git에 올리지 않는다.
