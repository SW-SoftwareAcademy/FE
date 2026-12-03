import fs from "node:fs";
import path from "node:path";
import type { ConfigContext, ExpoConfig } from "expo/config";

const GOOGLE_SERVICES_JSON = "./firebase/google-services.json";
const GOOGLE_SERVICE_INFO_PLIST = "./firebase/GoogleService-Info.plist";

const hasFile = (filePath: string) => fs.existsSync(path.resolve(__dirname, filePath));

const hasFirebaseFiles = hasFile(GOOGLE_SERVICES_JSON) && hasFile(GOOGLE_SERVICE_INFO_PLIST);

// Google 로그인: iOS 는 iOS 클라이언트 ID 를 뒤집은 주소 체계(com.googleusercontent.apps.…)가 필요하다
// 클라이언트 ID 가 없으면(설정 전) 플러그인을 빼서 빌드는 그대로 된다
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() ?? "";
const googleIosUrlScheme = GOOGLE_IOS_CLIENT_ID
  ? `com.googleusercontent.apps.${GOOGLE_IOS_CLIENT_ID.replace(/\.apps\.googleusercontent\.com$/, "")}`
  : "";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "JOGAKBO",
  slug: "jogakbo-fe",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "jogakbo",
  userInterfaceStyle: "light",
  ios: {
    bundleIdentifier: "com.jogakbo.app",
    icon: "./assets/expo.icon",
    supportsTablet: false,
    ...(hasFirebaseFiles && { googleServicesFile: GOOGLE_SERVICE_INFO_PLIST }),
    infoPlist: {
      UIBackgroundModes: ["remote-notification"],
    },
  },
  android: {
    package: "com.jogakbo.app",
    adaptiveIcon: {
      backgroundColor: "#FFFEFB",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
    ...(hasFirebaseFiles && { googleServicesFile: GOOGLE_SERVICES_JSON }),
    // 비밀번호 재설정 메일 링크(https)를 앱의 같은 경로 화면(/auth/password/reset?token=…)으로 연다
    // 서버 /.well-known/assetlinks.json 에 앱 서명 SHA-256 이 등록돼야 확인 없이 바로 열린다
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [{ scheme: "https", host: "api.timeto.asia", pathPrefix: "/auth/password/reset" }],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
  },
  web: {
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    // 알림 색상: 앱 값이 라이브러리 기본값을 덮도록 tools:replace (firebase.json 대신).
    // Manifest 수정은 뒤에 등록된 플러그인부터 실행되므로 맨 앞에 둬야 다른 플러그인이 넣은 값까지 고친다
    "./plugins/withNotificationColorReplace",
    "expo-router",
    // Circle 지갑 SDK: iOS Podfile 저장소(연결 방식은 dynamic 유지), Android GitHub Packages 저장소(인증은 PWSDK_MAVEN_* 환경변수)
    "./plugins/withCirclePwPodSource",
    "./plugins/withCirclePwMaven",
    // Android 릴리스 서명: 키 경로·비밀번호는 ~/.gradle/gradle.properties(JOGAKBO_UPLOAD_*)에만
    "./plugins/withAndroidReleaseSigning",
    ...(googleIosUrlScheme
      ? [
          ["@react-native-google-signin/google-signin", { iosUrlScheme: googleIosUrlScheme }] as [
            string,
            { iosUrlScheme: string },
          ],
        ]
      : []),
    [
      "expo-splash-screen",
      {
        backgroundColor: "#FFFEFB",
        image: "./assets/images/splash-icon.png",
        imageWidth: 76,
      },
    ],
    [
      "expo-build-properties",
      {
        ios: {
          useFrameworks: "dynamic",
        },
        android: {
          // 릴리스 빌드 코드 축소(R8)
          // - Circle SDK 가 쓰지 않는 Firebase 소셜 로그인 클래스를 참조해서 경고만 끈다 (R8 의 missing_rules.txt)
          // - Circle SDK 는 Retrofit · Gson 으로 응답을 읽는데, R8 이 제네릭 타입 정보를 지우면
          //   'Class cannot be cast to ParameterizedType' 로 PIN 화면이 안 뜬다 → 타입 정보 · SDK 클래스를 남긴다
          extraProguardRules: [
            "-dontwarn com.google.firebase.auth.ktx.AuthKt",
            "-dontwarn com.google.firebase.ktx.Firebase",
            "-keepattributes Signature,InnerClasses,EnclosingMethod,*Annotation*,Exceptions",
            "-keep class circle.programmablewallet.** { *; }",
            "-keep interface circle.programmablewallet.** { *; }",
            "-keep class com.circlefin.** { *; }",
            "-keep,allowobfuscation,allowshrinking interface retrofit2.Call",
            "-keep,allowobfuscation,allowshrinking class retrofit2.Response",
            "-keep,allowobfuscation,allowshrinking class kotlin.coroutines.Continuation",
            "-keep,allowobfuscation,allowshrinking class com.google.gson.reflect.TypeToken",
            "-keep,allowobfuscation,allowshrinking class * extends com.google.gson.reflect.TypeToken",
          ].join("\n"),
        },
      },
    ],
    [
      "expo-camera",
      {
        cameraPermission: "굿즈 사진과 샘플 사진을 찍기 위해 카메라를 사용해요.",
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission: "탑승 후기에 굿즈 사진을 올리기 위해 사진 보관함을 사용해요.",
        cameraPermission: "탑승 후기에 올릴 굿즈 사진을 찍기 위해 카메라를 사용해요.",
        microphonePermission: false,
      },
    ],
    [
      // 뱃표 공유 이미지를 사진첩에 저장 (저장만 하고 사진을 읽지 않는다)
      "expo-media-library",
      {
        savePhotosPermission: "뱃표 공유 이미지를 사진첩에 저장하기 위해 사용해요.",
        isAccessMediaLocationEnabled: false,
        granularPermissions: ["photo"],
      },
    ],
    [
      "expo-notifications",
      {
        color: "#3F4A7C",
      },
    ],
    ...(hasFirebaseFiles
      ? (["@react-native-firebase/app", "@react-native-firebase/messaging"] as const)
      : []),
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    hasFirebaseFiles,
  },
});
