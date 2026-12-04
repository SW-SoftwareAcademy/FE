import { useEventListener } from "expo";
import { useFocusEffect } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useRef } from "react";
import { AppState, useWindowDimensions, View } from "react-native";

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
  // 화면이 보이는 동안엔 계속 재생한다. 안드로이드는 다른 화면에 다녀오거나 앱이 뒤로 갔다 오면
  // 영상이 멈춘 채로 남아서, 멈추면 다시 튼다
  const focused = useRef(true);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      player.play();
      return () => {
        focused.current = false;
        player.pause();
      };
    }, [player]),
  );

  useEventListener(player, "playingChange", ({ isPlaying }) => {
    if (!isPlaying && focused.current && AppState.currentState === "active") player.play();
  });
  // 끝까지 간 뒤 반복이 안 걸린 경우에도 처음부터
  useEventListener(player, "playToEnd", () => {
    player.replay();
  });

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && focused.current) player.play();
    });
    return () => sub.remove();
  }, [player]);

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
