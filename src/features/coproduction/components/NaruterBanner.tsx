import { Image } from "expo-image";
import { router } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, useWindowDimensions, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import type { NaruterItem } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const BANNER_HEIGHT = 184;
const SIDE = 20;
// 배너 사이 간격을 화면 여백과 같게 해 넘긴 뒤 이전 배너가 가장자리에 비치지 않게
const GAP = SIDE;
// 손대지 않으면 몇 초마다 다음 배너로
const AUTO_MS = 4500;

const openItem = (item: NaruterItem) =>
  item.kind === "survey"
    ? router.push({ pathname: "/surveys/[surveyId]", params: { surveyId: item.data.id } })
    : router.push({
        pathname: "/coproductions/[coproductionId]",
        params: { coproductionId: item.data.id },
      });

function BannerCard({ item, width }: { item: NaruterItem; width: number }) {
  const t = useT();
  const survey = item.kind === "survey";

  return (
    <Pressable
      onPress={() => openItem(item)}
      style={{ width, height: BANNER_HEIGHT }}
      className="overflow-hidden rounded-2xl bg-tint"
      accessibilityRole="button"
    >
      <Image
        source={item.data.image}
        style={{ position: "absolute", width: "100%", height: "100%" }}
        contentFit="cover"
        transition={150}
      />
      {/* 글자가 잘 읽히게 왼쪽에서 오른쪽으로 옅어지는 어두운 막 */}
      <Svg width="100%" height="100%" style={{ position: "absolute" }}>
        <Defs>
          <LinearGradient id="banner-shade" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#22201C" stopOpacity={0.72} />
            <Stop offset="0.65" stopColor="#22201C" stopOpacity={0.25} />
            <Stop offset="1" stopColor="#22201C" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#banner-shade)" />
      </Svg>
      <View className="flex-1 justify-between p-5">
        <View>
          <View className="self-start rounded-full bg-white/20 px-2.5 py-1">
            <Text className="font-bold text-[11px] text-white">
              {survey ? "새 수요조사" : "새 공동제작"}
            </Text>
          </View>
          <Text
            className="mt-2.5 w-[70%] font-bold text-[20px] leading-[27px] text-white"
            numberOfLines={2}
          >
            {item.data.title}
          </Text>
          <Text className="mt-1 text-[13px] text-white/80" numberOfLines={1}>
            {t("{{name}} 작가", { name: item.data.artistName })}
          </Text>
        </View>
        <View className="flex-row items-center gap-1 self-start rounded-full bg-white px-3.5 py-2">
          <Text className="font-bold text-[13px] text-ink">
            {survey ? "수요조사 참여하기" : "배 보러 가기"}
          </Text>
          <ArrowRight size={14} color={colors.ink} />
        </View>
      </View>
    </Pressable>
  );
}

// 나루터 맨 위: 가장 최근에 올린 수요조사 · 공동제작을 넘겨 본다
export default function NaruterBanner({ items }: { items: NaruterItem[] }) {
  const { width: screen } = useWindowDimensions();
  const width = screen - SIDE * 2;
  const listRef = useRef<FlatList<NaruterItem>>(null);
  const [page, setPage] = useState(0);
  const touched = useRef(false);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      if (touched.current) return;
      setPage((current) => {
        const next = (current + 1) % items.length;
        listRef.current?.scrollToOffset({ offset: next * (width + GAP), animated: true });
        return next;
      });
    }, AUTO_MS);
    return () => clearInterval(timer);
  }, [items.length, width]);

  if (items.length === 0) return null;

  return (
    <View>
      <FlatList
        ref={listRef}
        horizontal
        data={items}
        keyExtractor={(item) => `${item.kind}-${item.data.id}`}
        renderItem={({ item }) => <BannerCard item={item} width={width} />}
        showsHorizontalScrollIndicator={false}
        snapToInterval={width + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: SIDE, gap: GAP }}
        onScrollBeginDrag={() => {
          touched.current = true;
        }}
        onMomentumScrollEnd={(event) =>
          setPage(Math.round(event.nativeEvent.contentOffset.x / (width + GAP)))
        }
        scrollEventThrottle={64}
        onScroll={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / (width + GAP)))}
      />
      {items.length > 1 && (
        <View className="mt-2.5 flex-row justify-center gap-1.5">
          {items.map((item, index) => (
            <View
              key={`${item.kind}-${item.data.id}`}
              className={`h-1.5 rounded-full ${index === page ? "w-4 bg-navy" : "w-1.5 bg-[#D6D2C8]"}`}
            />
          ))}
        </View>
      )}
    </View>
  );
}
