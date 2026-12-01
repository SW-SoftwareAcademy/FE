// 알림 색상 Manifest 충돌 정리.
// expo-notifications 가 앱 Manifest 에 com.google.firebase.messaging.default_notification_color 를 넣고,
// @react-native-firebase/messaging 라이브러리 Manifest 도 같은 값을 기본색으로 넣어 병합이 충돌한다.
// 라이브러리 쪽에 앱 색상(@color/…)을 넘기면(firebase.json) 릴리스 빌드의 라이브러리 리소스 검사에서 실패하므로,
// 앱 Manifest 값에 tools:replace 를 붙여 앱 색상이 이기게 한다 (RNFB 공식 Expo 플러그인과 같은 방식).
const { withAndroidManifest } = require("expo/config-plugins");

const NAME = "com.google.firebase.messaging.default_notification_color";

module.exports = function withNotificationColorReplace(config) {
  return withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    manifest.$ = { ...manifest.$, "xmlns:tools": "http://schemas.android.com/tools" };
    const application = manifest.application?.[0];
    const entry = application?.["meta-data"]?.find((item) => item.$["android:name"] === NAME);
    if (entry) entry.$["tools:replace"] = "android:resource";
    return mod;
  });
};
