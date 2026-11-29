import fs from "node:fs";
import path from "node:path";
import type { ConfigContext, ExpoConfig } from "expo/config";

const GOOGLE_SERVICES_JSON = "./firebase/google-services.json";
const GOOGLE_SERVICE_INFO_PLIST = "./firebase/GoogleService-Info.plist";

const hasFile = (filePath: string) => fs.existsSync(path.resolve(__dirname, filePath));

const hasFirebaseFiles = hasFile(GOOGLE_SERVICES_JSON) && hasFile(GOOGLE_SERVICE_INFO_PLIST);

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
      backgroundColor: "#F3EEDF",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
    ...(hasFirebaseFiles && { googleServicesFile: GOOGLE_SERVICES_JSON }),
  },
  web: {
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    // Circle 지갑 SDK: iOS Podfile 저장소(연결 방식은 dynamic 유지), Android GitHub Packages 저장소(인증은 PWSDK_MAVEN_* 환경변수)
    "./plugins/withCirclePwPodSource",
    "./plugins/withCirclePwMaven",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#F3EEDF",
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
