// Circle 사용자 제어형 지갑 iOS SDK 저장소(CocoaPods spec repo)를 Podfile 맨 위에 추가한다.
// Circle 공식 podfile-modifier 는 use_frameworks! 를 static 으로 강제하는데, RNFirebase(SPM)는 static 에서 설치를 막는다.
// 그래서 저장소 줄만 넣고 연결 방식은 app.config 의 expo-build-properties(dynamic)를 그대로 쓴다.
const { withDangerousMod } = require("expo/config-plugins");
const fs = require("node:fs/promises");
const path = require("node:path");

const SOURCES = [
  "source 'https://github.com/circlefin/w3s-ios-sdk.git'",
  "source 'https://cdn.cocoapods.org/'",
];

module.exports = function withCirclePwPodSource(config) {
  return withDangerousMod(config, [
    "ios",
    async (mod) => {
      const podfile = path.join(mod.modRequest.platformProjectRoot, "Podfile");
      const contents = await fs.readFile(podfile, "utf8");
      const missing = SOURCES.filter((line) => !contents.includes(line));
      if (missing.length > 0) {
        await fs.writeFile(podfile, `${missing.join("\n")}\n${contents}`);
      }
      return mod;
    },
  ]);
};
