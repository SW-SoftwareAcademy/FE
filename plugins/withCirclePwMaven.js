// Circle 사용자 제어형 지갑 Android SDK 저장소(GitHub Packages)를 android/build.gradle 에 추가한다.
// 인증 값은 코드에 두지 않고 빌드할 때 환경변수(PWSDK_MAVEN_*)로만 읽는다. 값은 .env(저장소 제외) 또는 EAS 비밀값에 둔다.
const { withProjectBuildGradle } = require("expo/config-plugins");

const MARKER = "// circle-pw-maven";

const REPOSITORY = `    ${MARKER}
    maven {
      url System.getenv('PWSDK_MAVEN_URL') ?: 'https://maven.pkg.github.com/circlefin/w3s-android-sdk'
      credentials {
        username System.getenv('PWSDK_MAVEN_USERNAME')
        password System.getenv('PWSDK_MAVEN_PASSWORD')
      }
    }
`;

module.exports = function withCirclePwMaven(config) {
  return withProjectBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      throw new Error("withCirclePwMaven: groovy build.gradle 만 지원해요");
    }
    const contents = mod.modResults.contents;
    if (contents.includes(MARKER)) return mod;

    // allprojects { repositories { ... } } 안에 넣는다
    const pattern = /(allprojects\s*\{\s*repositories\s*\{\n)/;
    if (!pattern.test(contents)) {
      throw new Error("withCirclePwMaven: allprojects.repositories 블록을 찾지 못했어요");
    }
    mod.modResults.contents = contents.replace(pattern, `$1${REPOSITORY}`);
    return mod;
  });
};
