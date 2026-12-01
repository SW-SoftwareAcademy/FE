import { useWindowDimensions, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import BannerMountain from "@/assets/icons/main/news/banner-mountain.svg";
import BannerSky from "@/assets/icons/main/news/banner-sky.svg";

// Figma '작가소식 메인화면' banner (1327:64180) · 산 두 겹 (1327:64186, 1327:64193). 390 폭 기준 좌표
const BASE_WIDTH = 390;
const BANNER_HEIGHT = 236;
const MOUNTAIN = { width: 342, height: 228, top: 20 };
// 그리는 순서 = Figma 순서 (오른쪽 산 위에 왼쪽 산)
const MOUNTAIN_LEFTS = [125, -78];

// 소식 탭 맨 위 배너. 지금은 정지 그림이고, 눈길을 끄는 애니메이션을 이 자리에 넣을 예정
export default function NewsBanner({ message }: { message?: string }) {
  const { width } = useWindowDimensions();
  const scale = width / BASE_WIDTH;

  return (
    <View style={{ width, height: BANNER_HEIGHT * scale, overflow: "hidden" }}>
      <BannerSky
        width={width}
        height={BANNER_HEIGHT * scale}
        preserveAspectRatio="none"
        style={{ position: "absolute", left: 0, top: 0 }}
      />
      {MOUNTAIN_LEFTS.map((left) => (
        <BannerMountain
          key={left}
          width={MOUNTAIN.width * scale}
          height={MOUNTAIN.height * scale}
          style={{ position: "absolute", left: left * scale, top: MOUNTAIN.top * scale }}
        />
      ))}
      {/* 배너 위 안내 문구 (팔로우한 작가가 없을 때) */}
      {message && (
        <View className="absolute left-0 right-0 items-center px-6" style={{ top: 26 * scale }}>
          <Text className="text-center font-bold text-[17px] leading-[24px] text-ink">
            {message}
          </Text>
        </View>
      )}
    </View>
  );
}
