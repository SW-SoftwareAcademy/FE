import { useVideoPlayer, VideoView } from "expo-video";
import { useWindowDimensions, View } from "react-native";
import Text from "@/shared/components/ui/Text";

// 소식 탭 맨 위 배너: 처마 풍경 · 까치 영상 (16:9, 소리 없음, 끝없이 반복)
const VIDEO = require("@/assets/videos/main/news/news-banner.mp4");
const RATIO = 9 / 16;
// 넓은 화면(웹 PC)에서 배너가 화면을 넘지 않게
const MAX_HEIGHT = 520;

export default function NewsBanner({ message }: { message?: string }) {
  const { width } = useWindowDimensions();
  const height = Math.min(width * RATIO, MAX_HEIGHT);
  const player = useVideoPlayer(VIDEO, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  return (
    <View style={{ width, height, overflow: "hidden" }} accessibilityLabel={message}>
      <VideoView
        player={player}
        style={{ width, height }}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
        pointerEvents="none"
      />
      {/* 안내 문구 (팔로우한 작가가 없을 때): 영상 위 왼쪽 아래, 장면이 바뀌어도 읽히게 반투명 바탕 */}
      {message && (
        <View
          className="absolute bottom-3 left-4 rounded-[10px] px-3 py-2"
          style={{ backgroundColor: "rgba(255,253,247,0.88)", maxWidth: 200 }}
        >
          <Text
            className="font-bold text-[13px] leading-[19px] text-ink"
            lineBreakStrategyIOS="hangul-word"
            style={{ wordBreak: "keep-all" } as object}
          >
            {message}
          </Text>
        </View>
      )}
    </View>
  );
}
