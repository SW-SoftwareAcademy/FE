// 소식 배너 호랑이 (기존 빈 화면 호랑이와 같은 느낌: 둥근 몸 · 주황 · 갈색 줄무늬 · 크림색 주둥이/배/발).
// 부위별로 나눠 각각 움직인다. 모든 부위는 같은 무대(viewBox 0 0 120 130)에 그려 겹쳐 쓴다
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";

export const TIGER_BOX = { width: 120, height: 130 } as const;
// 회전 중심 (무대 좌표)
export const TIGER_PIVOT = {
  feet: { x: 61, y: 126 },
  neck: { x: 60, y: 78 },
  swatShoulder: { x: 43, y: 86 },
  restShoulder: { x: 79, y: 86 },
  tail: { x: 84, y: 114 },
} as const;

const T = {
  orange: "#E07A2E",
  shade: "#C9661F",
  stripe: "#3B2A22",
  cream: "#F7E9D3",
  creamShade: "#EAD6BA",
  white: "#FFFFFF",
  outline: "#A84E16",
};

function Layer({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <Svg
      width={size}
      height={(size * TIGER_BOX.height) / TIGER_BOX.width}
      viewBox={`0 0 ${TIGER_BOX.width} ${TIGER_BOX.height}`}
    >
      {children}
    </Svg>
  );
}

// 꼬리: 몸 뒤에서 위로 말려 올라간다. 고리 줄무늬 · 크림색 끝
export function TigerTail({ size }: { size: number }) {
  return (
    <Layer size={size}>
      <Path
        d="M82 116 C96 118 108 108 108 94 C108 84 102 78 98 76"
        fill="none"
        stroke={T.orange}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <G stroke={T.stripe} strokeWidth={9} strokeLinecap="butt">
        <Path d="M95 116.5 L97 116" />
        <Path d="M105 106 L106.5 104" />
        <Path d="M108 93 L108 91" />
      </G>
      <Path
        d="M101 79 C99.5 77.5 98.5 76.6 98 76"
        fill="none"
        stroke={T.cream}
        strokeWidth={9}
        strokeLinecap="round"
      />
    </Layer>
  );
}

// 몸 · 다리 · 발 · 배
export function TigerBody({ size }: { size: number }) {
  return (
    <Layer size={size}>
      <Path d="M36 124 C28 104 33 80 60 76 C87 80 92 104 85 124 Z" fill={T.orange} />
      <Path
        d="M80 82 C88 92 89 108 85 124 L78 124 C82 108 82 94 76 84 Z"
        fill={T.shade}
        opacity={0.5}
      />
      <Ellipse cx={60.5} cy={106} rx={15} ry={16} fill={T.cream} />
      <G fill={T.stripe}>
        <Path d="M35 100 C40 98 44 100 45 103 C41 102 38 102 35 103 Z" />
        <Path d="M34 110 C39 108 43 110 44 113 C40 112 37 112 34 113 Z" />
        <Path d="M86 100 C81 98 77 100 76 103 C80 102 83 102 86 103 Z" />
        <Path d="M87 110 C82 108 78 110 77 113 C81 112 84 112 87 113 Z" />
      </G>
      <Ellipse cx={47} cy={124} rx={11} ry={5.5} fill={T.cream} />
      <Ellipse cx={74} cy={124} rx={11} ry={5.5} fill={T.cream} />
      <G stroke={T.creamShade} strokeWidth={1.2} strokeLinecap="round">
        <Path d="M44 122 V126" />
        <Path d="M50 122 V126" />
        <Path d="M71 122 V126" />
        <Path d="M77 122 V126" />
      </G>
    </Layer>
  );
}

// 머리 (귀 · 얼굴 · 줄무늬 · 주둥이 · 코). 눈은 깜빡이려고 따로
export function TigerHead({ size }: { size: number }) {
  return (
    <Layer size={size}>
      <Circle cx={35} cy={30} r={11} fill={T.stripe} />
      <Circle cx={35} cy={30} r={6.5} fill={T.cream} />
      <Circle cx={85} cy={30} r={11} fill={T.stripe} />
      <Circle cx={85} cy={30} r={6.5} fill={T.cream} />
      <Ellipse cx={60} cy={52} rx={33} ry={28} fill={T.orange} />
      <G fill={T.stripe}>
        <Path d="M54 27 C56 25 64 25 66 27 C63 29 57 29 54 27 Z" />
        <Path d="M56 33 C58 31.5 62 31.5 64 33 C62 34.5 58 34.5 56 33 Z" />
        <Path d="M27.5 46 C32 45 36 47 37 50 C33 49.5 30 49.5 27.6 50.5 Z" />
        <Path d="M28 56 C32 55 35 57 36 59.5 C32.5 59 30 59 28.5 60 Z" />
        <Path d="M92.5 46 C88 45 84 47 83 50 C87 49.5 90 49.5 92.4 50.5 Z" />
        <Path d="M92 56 C88 55 85 57 84 59.5 C87.5 59 90 59 91.5 60 Z" />
      </G>
      <Ellipse cx={60} cy={64} rx={17} ry={12} fill={T.cream} />
      <Ellipse cx={46} cy={66} rx={5} ry={3} fill="#F2A98A" opacity={0.55} />
      <Ellipse cx={74} cy={66} rx={5} ry={3} fill="#F2A98A" opacity={0.55} />
      <Path
        d="M55.5 58 C57 56.5 63 56.5 64.5 58 C63.5 60.5 61.5 61.5 60 61.5 C58.5 61.5 56.5 60.5 55.5 58 Z"
        fill={T.stripe}
      />
      <Path
        d="M60 61.5 V64.5 M60 64.5 C58.5 67 55.5 67 54.5 65.5 M60 64.5 C61.5 67 64.5 67 65.5 65.5"
        fill="none"
        stroke={T.stripe}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </Layer>
  );
}

// 눈 (흰자 · 눈동자 · 반짝이). 풍경 쪽(왼쪽 위)을 올려다본다
export function TigerEyes({ size }: { size: number }) {
  return (
    <Layer size={size}>
      {[46, 74].map((x) => (
        <G key={x}>
          <Circle cx={x} cy={48} r={6.4} fill={T.cream} />
          <Circle cx={x} cy={48} r={4.6} fill={T.white} />
          <Circle cx={x - 1.3} cy={46.6} r={3} fill={T.stripe} />
          <Circle cx={x - 2.2} cy={45.6} r={0.9} fill={T.white} />
        </G>
      ))}
    </Layer>
  );
}

// 팔: 어깨에서 내려오는 둥근 막대 + 크림색 발. swat = 풍경을 치는 팔(왼쪽), rest = 배에 얹은 팔(오른쪽)
export function TigerArm({ size, side }: { size: number; side: "swat" | "rest" }) {
  const { x, y } = side === "swat" ? TIGER_PIVOT.swatShoulder : TIGER_PIVOT.restShoulder;
  const dir = side === "swat" ? -1 : 1;
  return (
    <Layer size={size}>
      {/* 테두리: 머리 · 몸과 겹쳐도 팔이 보이게 */}
      <Path
        d={`M${x} ${y} C${x + dir * -1} ${y + 8} ${x + dir * 1} ${y + 15} ${x + dir * 3} ${y + 20}`}
        fill="none"
        stroke={T.outline}
        strokeWidth={12.5}
        strokeLinecap="round"
      />
      <Path
        d={`M${x} ${y} C${x + dir * -1} ${y + 8} ${x + dir * 1} ${y + 15} ${x + dir * 3} ${y + 20}`}
        fill="none"
        stroke={T.orange}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <Path
        d={`M${x + dir * -2.5} ${y + 7} C${x + dir * 1} ${y + 7.5} ${x + dir * 2.5} ${y + 9} ${x + dir * 3.5} ${y + 10}`}
        fill="none"
        stroke={T.stripe}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Ellipse cx={x + dir * 3.2} cy={y + 21} rx={7.4} ry={6.4} fill={T.outline} />
      <Ellipse cx={x + dir * 3.2} cy={y + 21} rx={6.2} ry={5.2} fill={T.cream} />
      <G stroke={T.creamShade} strokeWidth={1} strokeLinecap="round">
        <Path d={`M${x + dir * 1.5} ${y + 23.5} V${y + 25.5}`} />
        <Path d={`M${x + dir * 4.8} ${y + 23.5} V${y + 25.5}`} />
      </G>
    </Layer>
  );
}
