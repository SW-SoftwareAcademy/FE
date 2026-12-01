// Android 릴리스 서명 (React Native 공식 방식: https://reactnative.dev/docs/signed-apk-android)
// android 폴더는 prebuild 로 다시 만들어지므로 app/build.gradle 에 release 서명 설정을 플러그인으로 넣는다.
// 키 파일 경로·비밀번호는 저장소에 두지 않고 ~/.gradle/gradle.properties 에만 둔다:
//   JOGAKBO_UPLOAD_STORE_FILE=/절대/경로/jogakbo-upload.jks
//   JOGAKBO_UPLOAD_KEY_ALIAS=jogakbo-upload
//   JOGAKBO_UPLOAD_STORE_PASSWORD=…
//   JOGAKBO_UPLOAD_KEY_PASSWORD=…
// 값이 없으면 예전처럼 디버그 키로 서명한다 (개발용 빌드는 그대로 된다)
const { withAppBuildGradle } = require("expo/config-plugins");

const MARKER = "// jogakbo-release-signing";

const RELEASE_SIGNING = `        ${MARKER}
        release {
            if (project.hasProperty('JOGAKBO_UPLOAD_STORE_FILE')) {
                storeFile file(JOGAKBO_UPLOAD_STORE_FILE)
                storePassword JOGAKBO_UPLOAD_STORE_PASSWORD
                keyAlias JOGAKBO_UPLOAD_KEY_ALIAS
                keyPassword JOGAKBO_UPLOAD_KEY_PASSWORD
            }
        }
`;

const RELEASE_USES =
  "signingConfig project.hasProperty('JOGAKBO_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug";

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      throw new Error("withAndroidReleaseSigning: groovy build.gradle 만 지원해요");
    }
    let contents = mod.modResults.contents;
    if (contents.includes(MARKER)) return mod;

    // signingConfigs { debug { … } } 뒤에 release 를 넣는다
    const signingConfigs = /(signingConfigs\s*\{\s*\n\s*debug\s*\{[^}]*\}\n)/;
    if (!signingConfigs.test(contents)) {
      throw new Error("withAndroidReleaseSigning: signingConfigs.debug 블록을 찾지 못했어요");
    }
    contents = contents.replace(signingConfigs, `$1${RELEASE_SIGNING}`);

    // buildTypes.release 의 디버그 서명을 바꾼다
    const releaseBuildType = /(release\s*\{[^{}]*?)signingConfig signingConfigs\.debug/;
    if (!releaseBuildType.test(contents)) {
      throw new Error(
        "withAndroidReleaseSigning: buildTypes.release 의 signingConfig 를 찾지 못했어요",
      );
    }
    contents = contents.replace(releaseBuildType, `$1${RELEASE_USES}`);

    mod.modResults.contents = contents;
    return mod;
  });
};
