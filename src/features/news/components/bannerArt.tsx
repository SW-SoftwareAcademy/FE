// 소식 배너 그림 조각 (Figma 'f레퍼런스 화면' 엽서 참고: 해 · 소용돌이 구름 · 단청 처마 · 풍경).
// 좌표는 배너 무대 390×280 기준. 움직임은 NewsBanner 가 조각을 감싸서 준다
import Svg, { Circle, G, Path } from "react-native-svg";

export const STAGE = { width: 390, height: 280 } as const;

const C = {
  sun: "#EE6A3C",
  cloud: "#FFFFFF",
  cloudLine: "#D6DCE4",
  ridge: "#6E6560",
  tile: "#1F2A3A",
  tileCap: "#2B3A52",
  green: "#3F7B3A",
  greenLight: "#7DB35A",
  yellow: "#E8C547",
  flower: "#E8603E",
  flowerCenter: "#F5D04A",
  rafter: "#4A3326",
  bronze: "#B8743F",
  bronzeDark: "#8C5530",
  fish: "#E0A23A",
  string: "#3A3A3A",
};

// 해: 붉은 원 (가운데가 살짝 밝게)
export function Sun({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx={32} cy={32} r={32} fill={C.sun} />
      <Circle cx={26} cy={26} r={18} fill="#F47C4E" opacity={0.5} />
    </Svg>
  );
}

// 소용돌이 구름 (전통 구름 문양 느낌: 둥근 덩어리 + 말린 선)
export function SwirlCloud({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 0.42} viewBox="0 0 140 59">
      <G fill={C.cloud}>
        <Circle cx={30} cy={36} r={20} />
        <Circle cx={58} cy={26} r={24} />
        <Circle cx={90} cy={32} r={20} />
        <Circle cx={116} cy={40} r={14} />
        <Path d="M8 50 H132 V58 H8 Z" />
      </G>
      <G fill="none" stroke={C.cloudLine} strokeWidth={2.4} strokeLinecap="round">
        <Path d="M50 30 C50 20 64 18 66 27 C67 33 58 35 57 29" />
        <Path d="M84 38 C84 30 96 29 97 36 C98 41 91 42 90 38" />
        <Path d="M20 44 C26 38 36 40 36 46" />
      </G>
    </Svg>
  );
}

const FLOWERS: [number, number][] = [
  [158, 142],
  [206, 133],
  [256, 120],
  [306, 106],
  [356, 92],
];
const TILE_CAPS: [number, number][] = [
  [140, 124],
  [168, 119],
  [196, 113],
  [224, 106],
  [252, 98],
  [280, 90],
  [308, 82],
  [336, 73],
  [364, 64],
];

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <G>
      {[0, 72, 144, 216, 288].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <Circle
            key={deg}
            cx={x + Math.cos(rad) * 4.2}
            cy={y + Math.sin(rad) * 4.2}
            r={3.6}
            fill={C.flower}
          />
        );
      })}
      <Circle cx={x} cy={y} r={2.4} fill={C.flowerCenter} />
    </G>
  );
}

// 단청 처마: 위 용마루 · 기와 · 수막새 · 초록 단청 띠(꽃 문양) · 서까래. 오른쪽 위에서 비스듬히 내려온다
export function Eave({ width }: { width: number }) {
  return (
    <Svg
      width={width}
      height={width * (STAGE.height / STAGE.width)}
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
    >
      {/* 서까래 (단청 띠 아래로 비치는 나무) */}
      <G stroke={C.rafter} strokeWidth={4} strokeLinecap="round">
        <Path d="M250 150 L282 196" />
        <Path d="M290 138 L326 186" />
        <Path d="M330 126 L368 172" />
        <Path d="M370 112 L392 140" />
      </G>
      {/* 초록 단청 띠 */}
      <Path
        d="M132 128 C170 124 260 108 390 70 L390 120 C300 150 210 162 148 162 C134 158 128 140 132 128 Z"
        fill={C.green}
      />
      <Path d="M140 150 C200 150 290 134 390 102" fill="none" stroke={C.yellow} strokeWidth={3} />
      <Path
        d="M142 156 C205 156 295 141 390 111"
        fill="none"
        stroke={C.greenLight}
        strokeWidth={2}
      />
      {FLOWERS.map(([x, y]) => (
        <Flower key={x} x={x} y={y} />
      ))}
      {/* 기와 */}
      <Path
        d="M124 108 C160 100 250 74 390 30 L390 72 C262 108 172 126 132 130 C122 124 120 114 124 108 Z"
        fill={C.tile}
      />
      {TILE_CAPS.map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r={9} fill={C.tileCap} />
      ))}
      {/* 용마루 */}
      <Path d="M136 96 C190 82 300 50 390 18 L390 32 C300 64 196 92 140 104 Z" fill={C.ridge} />
      {/* 처마 끝 들림 */}
      <Path
        d="M120 112 C112 104 116 94 126 96"
        fill="none"
        stroke={C.tile}
        strokeWidth={7}
        strokeLinecap="round"
      />
    </Svg>
  );
}

// 풍경: 고리 줄 · 종 · 아래 줄 · 물고기. 맨 위(줄 끝)를 중심으로 흔든다
export const BELL = { width: 34, height: 70 } as const;

export function WindBell() {
  return (
    <Svg width={BELL.width} height={BELL.height} viewBox="0 0 34 70">
      <Path d="M17 0 V14" stroke={C.string} strokeWidth={1.2} />
      <Path d="M5 40 C5 24 10 14 17 14 C24 14 29 24 29 40 Z" fill={C.bronze} />
      <Path d="M3 40 H31 V44 H3 Z" fill={C.bronzeDark} />
      <G fill={C.bronzeDark}>
        <Circle cx={11} cy={34} r={1.2} />
        <Circle cx={17} cy={35} r={1.2} />
        <Circle cx={23} cy={34} r={1.2} />
      </G>
      <Path d="M17 44 V58" stroke={C.string} strokeWidth={1.2} />
      <Path d="M8 63 C10 58 20 58 24 62 L30 58 L29 66 L24 64 C20 68 10 68 8 63 Z" fill={C.fish} />
    </Svg>
  );
}

// 종이 울릴 때 옆에 번지는 짧은 선
export function RingMarks({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30">
      <G stroke={C.sun} strokeWidth={2.2} strokeLinecap="round">
        <Path d="M4 6 L10 11" />
        <Path d="M2 16 H10" />
        <Path d="M4 26 L10 21" />
      </G>
    </Svg>
  );
}
