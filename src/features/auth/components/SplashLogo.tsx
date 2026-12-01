import { memo } from "react";
import { View } from "react-native";
import Animated, { Easing, type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { TIMELINE_MS } from "@/features/auth/lib/splashKnot";
import {
  LOGO_FRAME,
  LOGO_PIECE_SCALE,
  LOGO_PIECES,
  type LogoPiece,
  roundedRectPath,
} from "@/features/auth/lib/splashLogo";

// Figma 이징: 투명도 · 회전은 easeIn, 크기는 살짝 부풀었다가 줄어드는 곡선
const EASE_IN = Easing.bezierFn(0.42, 0, 1, 1);
const EASE_SCALE = Easing.bezierFn(0.3, -0.05, 0.7, -0.5);

function Piece({ piece, time }: { piece: LogoPiece; time: SharedValue<number> }) {
  const { start, end, rotate } = piece;

  const style = useAnimatedStyle(() => {
    const ratio = time.value / TIMELINE_MS;
    const p = Math.min(1, Math.max(0, (ratio - start) / (end - start)));
    const fade = EASE_IN(p);
    return {
      opacity: 1 - fade,
      transform: [
        { rotate: `${rotate * fade}deg` },
        { scale: 1 - (1 - LOGO_PIECE_SCALE) * EASE_SCALE(p) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        { position: "absolute", left: piece.x, top: piece.y, width: piece.w, height: piece.h },
        style,
      ]}
    >
      {/* 로고 프레임 좌표 그대로 그리고 조각 영역만 보이게 */}
      <Svg width={piece.w} height={piece.h} viewBox={`${piece.x} ${piece.y} ${piece.w} ${piece.h}`}>
        {piece.shapes.map((shape, index) =>
          shape.kind === "rect" ? (
            <Path
              key={index}
              d={roundedRectPath(shape.x, shape.y, shape.w, shape.h, shape.r)}
              fill={shape.fill}
            />
          ) : (
            <Path
              key={index}
              d={shape.d}
              fill={shape.fill}
              transform={`translate(${shape.x} ${shape.y})`}
            />
          ),
        )}
      </Svg>
    </Animated.View>
  );
}

// 스플래시 로고: 매듭이 풀리는 동안 조각이 하나씩 작아지며 돌고 사라진다 (Figma 342:19282)
function SplashLogo({ time }: { time: SharedValue<number> }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: LOGO_FRAME.x,
        top: LOGO_FRAME.y,
        width: LOGO_FRAME.width,
        height: LOGO_FRAME.height,
      }}
    >
      {LOGO_PIECES.map((piece) => (
        <Piece key={piece.id} piece={piece} time={time} />
      ))}
    </View>
  );
}

export default memo(SplashLogo);
