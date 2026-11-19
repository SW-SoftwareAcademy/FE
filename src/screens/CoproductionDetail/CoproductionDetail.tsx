import { router, useLocalSearchParams } from "expo-router";
import { Heart, Share2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import ArtistName from "@/features/artist/components/ArtistName";
import ReviewsTab from "@/features/artistProfile/components/ReviewsTab";
import BoatHero from "@/features/coproduction/components/BoatHero";
import DetailGallery from "@/features/coproduction/components/DetailGallery";
import DetailTabs, { type DetailTab } from "@/features/coproduction/components/DetailTabs";
import {
  GoodsInfoDetail,
  PaymentDetail,
  ShippingDetail,
} from "@/features/coproduction/components/InfoDetails";
import InfoRow from "@/features/coproduction/components/InfoRow";
import InquiryList from "@/features/coproduction/components/InquiryList";
import PriceTiers from "@/features/coproduction/components/PriceTiers";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import type { CoproductionDetail as Detail } from "@/features/coproduction/types";
import FollowButton from "@/features/follow/components/FollowButton";
import BackHeader from "@/shared/components/layout/BackHeader";
import Avatar from "@/shared/components/ui/Avatar";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { shareMessage } from "@/shared/lib/share";
import { colors } from "@/shared/theme/colors";

function getCta(item: Detail) {
  if (!item.arrivalCountries.includes(MY_COUNTRY)) {
    return {
      label: "굿즈 제안하기",
      active: true,
      onPress: () =>
        router.push({ pathname: "/proposal/[artistId]", params: { artistId: item.artistId } }),
    };
  }
  if (item.status === "recruiting") {
    return {
      label: item.boardingNumber ? `탑승 중 · No.${item.boardingNumber}` : "탑승하기",
      active: !item.boardingNumber,
      onPress: undefined,
    };
  }
  if (item.status === "paying")
    return { label: "결제 진행 중이에요", active: false, onPress: undefined };
  if (item.status === "producing")
    return { label: "제작 중이에요", active: false, onPress: undefined };

  return { label: "발송 완료", active: false, onPress: undefined };
}

function BottomBar({ item }: { item: Detail }) {
  const [liked, setLiked] = useState(false);
  const cta = getCta(item);
  const blocked = !item.arrivalCountries.includes(MY_COUNTRY);

  return (
    <View
      className="bg-paper"
      style={{
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: -2 },
        elevation: 6,
      }}
    >
      {blocked && (
        <Text className="pt-3 text-center text-[13px]">
          우리 나라({COUNTRY_LABEL[MY_COUNTRY]})는 아직 갈 수 없어요 · 도착 가능:{" "}
          {item.arrivalCountries.map((code) => COUNTRY_LABEL[code]).join(" · ")}
        </Text>
      )}
      <View className="flex-row items-center gap-2 px-4 pb-3 pt-3">
        {!blocked && (
          <>
            <Pressable
              onPress={() => setLiked((prev) => !prev)}
              className="w-12 items-center"
              accessibilityLabel="좋아요"
            >
              <Heart
                size={24}
                color={liked ? colors.terra : colors.ink}
                fill={liked ? colors.terra : "transparent"}
              />
              <Text className="mt-1 text-[12px] text-sub">{item.likeCount + (liked ? 1 : 0)}</Text>
            </Pressable>
            <Pressable
              onPress={() => shareMessage(`JOGAKBO 공동제작 · ${item.title}`)}
              className="w-12 items-center"
              accessibilityLabel="공유"
            >
              <Share2 size={24} color={colors.ink} />
              <Text className="mt-1 text-[12px] text-sub">{item.shareCount}</Text>
            </Pressable>
          </>
        )}
        <Pressable
          onPress={cta.onPress}
          className={`ml-auto h-[52px] flex-1 items-center justify-center rounded-[10px] ${
            cta.active
              ? "bg-navy"
              : item.boardingNumber
                ? "border border-navy bg-card"
                : "bg-[#E5E5E5]"
          }`}
        >
          <Text
            className={`font-bold text-[16px] ${cta.active ? "text-white" : item.boardingNumber ? "text-navy" : "text-sub"}`}
          >
            {cta.label}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function DetailBody({ item }: { item: Detail }) {
  const [tab, setTab] = useState<DetailTab>("story");
  const artist = ARTIST_BY_ID[item.artistId];

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <DetailGallery images={item.images} firstImageFit={item.imageFit} />
        <View className="px-5 pt-5">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() =>
                router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
              }
              className="flex-row items-center gap-2"
            >
              <Avatar source={artist.avatar} size={28} />
              <ArtistName name={artist.name} verified={artist.verified} />
            </Pressable>
            <FollowButton artistId={artist.id} artistName={artist.name} />
          </View>
          <Text className="mt-4 font-bold text-[22px]">{item.title}</Text>
          <Text className="mt-1 font-bold text-[18px]">{item.price.toLocaleString("ko-KR")}원</Text>
          {item.tiers.length > 0 && (
            <View className="mt-5">
              <PriceTiers
                tiers={item.tiers}
                quantity={item.currentQuantity}
                goalQuantity={item.goalQuantity}
              />
            </View>
          )}
          <View className="mt-5">
            <BoatHero item={item} />
          </View>
          <View className="mt-3">
            <InfoRow label="배송비" summary={item.shippingSummary}>
              <ShippingDetail item={item} />
            </InfoRow>
            <InfoRow label="펀딩 기간" summary={item.fundingPeriod} />
            <InfoRow label="결제" summary={item.paymentSummary}>
              <PaymentDetail item={item} />
            </InfoRow>
            <InfoRow label="예상 발송 시작일" summary={item.shipStartDate} />
            <InfoRow label="굿즈 정보" summary={item.goodsSummary}>
              <GoodsInfoDetail item={item} />
            </InfoRow>
          </View>
        </View>
        <View className="mt-10">
          <DetailTabs value={tab} onChange={setTab} />
        </View>
        {tab === "story" && (
          <View className="px-5 pt-6">
            <Text className="font-bold text-[16px]">{item.kStory.title}</Text>
            <Text className="mt-2 text-[14px] leading-[21px]">{item.kStory.body}</Text>
          </View>
        )}
        {tab === "reviews" && (
          <ReviewsTab
            reviewSummary={item.reviewSummary}
            reviews={item.reviews}
            artistName={item.artistName}
          />
        )}
        {tab === "inquiries" && <InquiryList inquiries={item.inquiries} />}
      </ScrollView>
      <BottomBar item={item} />
    </View>
  );
}

function DetailSkeleton() {
  return (
    <View>
      <Skeleton height={300} radius={0} />
      <View className="px-5 pt-10">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Skeleton width={28} height={28} radius={14} />
            <Skeleton width={26} height={10} />
          </View>
          <Skeleton width={72} height={32} radius={16} />
        </View>
        <View className="mt-4 gap-3">
          <Skeleton width={148} height={14} />
          <Skeleton width={74} height={12} />
        </View>
        <View className="mt-5">
          <Skeleton height={200} radius={16} />
        </View>
      </View>
    </View>
  );
}

export default function CoproductionDetail() {
  const { coproductionId = "" } = useLocalSearchParams<{ coproductionId: string }>();
  const { data, isPending } = useCoproductionQuery(coproductionId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="" />
      {isPending ? (
        <DetailSkeleton />
      ) : data ? (
        <DetailBody item={data} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">공동제작을 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
