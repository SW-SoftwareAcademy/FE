import { useVideoPlayer, VideoView } from "expo-video";
import { useWindowDimensions, View } from "react-native";

// 소식 탭 맨 위 배너: 처마 풍경 · 까치 영상 (16:9, 소리 없음, 끝없이 반복)
const VIDEO = require("@/assets/videos/main/news/news-banner.mp4");
const RATIO = 9 / 16;
// 넓은 화면(웹 PC)에서 배너가 화면을 넘지 않게
const MAX_HEIGHT = 520;

export default function NewsBanner() {
  const { width } = useWindowDimensions();
  const height = Math.min(width * RATIO, MAX_HEIGHT);
  const player = useVideoPlayer(VIDEO, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  return (
    <View style={{ width, height, overflow: "hidden" }}>
      <VideoView
        player={player}
        style={{ width, height }}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
        pointerEvents="none"
      />
    </View>
  );
}
