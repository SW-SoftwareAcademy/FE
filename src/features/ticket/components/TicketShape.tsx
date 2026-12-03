import { useState } from "react";
import { type LayoutChangeEvent, PixelRatio, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

// 뱃표 외곽 (Figma '뱃표 외곽 (홈 파임)'): 둥근 사각형에서 절취선 자리 위 · 아래를 반원으로 파낸 한 덩어리.
// 테두리를 한 번에 그려서 파인 자리 위로 선이 겹쳐 보이지 않는다
export const TICKET_RADIUS = 14;
export const NOTCH_RADIUS = 9;

// notchFromRight = 오른쪽 끝에서 파인 자리 가운데까지 거리
export const ticketPath = (
  w: number,
  h: number,
  notchFromRight: number,
  inset: number,
  r = TICKET_RADIUS,
  n = NOTCH_RADIUS,
) => {
  const L = inset;
  const T = inset;
  const R = w - inset;
  const B = h - inset;
  const cx = w - notchFromRight;
  const rr = r - inset;
  const nr = n + inset;
  return [
    `M${L + rr} ${T}`,
    `H${cx - nr}`,
    `A${nr} ${nr} 0 0 0 ${cx + nr} ${T}`,
    `H${R - rr}`,
    `A${rr} ${rr} 0 0 1 ${R} ${T + rr}`,
    `V${B - rr}`,
    `A${rr} ${rr} 0 0 1 ${R - rr} ${B}`,
    `H${cx + nr}`,
    `A${nr} ${nr} 0 0 0 ${cx - nr} ${B}`,
    `H${L + rr}`,
    `A${rr} ${rr} 0 0 1 ${L} ${B - rr}`,
    `V${T + rr}`,
    `A${rr} ${rr} 0 0 1 ${L + rr} ${T}`,
    "Z",
  ].join("");
};

// 안드로이드는 칸 크기의 소수점 아래 픽셀을 버려서, 끝에 딱 붙여 그린 오른쪽 · 아래 테두리가 잘린다.
// 물리 픽셀 1칸만큼 안쪽으로 들여 그린다 (웹 · iOS 에서도 눈에 띄지 않는 차이)
const EDGE_GAP = 1 / PixelRatio.get();

export default function TicketShape({
  notchFromRight,
  fill,
  stroke,
  strokeWidth,
}: {
  notchFromRight: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
}) {
  const [size, setSize] = useState<{ w: number; h: number }>();
  const onLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
    setSize((prev) =>
      prev && prev.w === layout.width && prev.h === layout.height
        ? prev
        : { w: layout.width, h: layout.height },
    );

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none">
      {size && (
        <Svg width={size.w} height={size.h}>
          <Path
            d={ticketPath(size.w, size.h, notchFromRight, strokeWidth / 2 + EDGE_GAP)}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </Svg>
      )}
    </View>
  );
}
