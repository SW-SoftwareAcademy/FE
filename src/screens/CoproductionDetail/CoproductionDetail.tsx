import { router, useLocalSearchParams } from "expo-router";
import { Ellipsis, Heart, Share2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import ArtistName from "@/features/artist/components/ArtistName";
import ReviewsTab from "@/features/artistProfile/components/ReviewsTab";
import BoardingSheet, {
  type BoardingInput,
} from "@/features/coproduction/components/BoardingSheet";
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
import ProjectInquiries from "@/features/coproduction/components/ProjectInquiries";
import ProjectReviews from "@/features/coproduction/components/ProjectReviews";
import LoginRequiredSheet from "@/features/auth/components/LoginRequiredSheet";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import MoreSheet from "@/features/coproduction/components/MoreSheet";
import PriceTiers from "@/features/coproduction/components/PriceTiers";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import useBoard from "@/features/coproduction/hooks/useBoard";
import useLikeProject from "@/features/coproduction/hooks/useLikeProject";
import useShareProject from "@/features/coproduction/hooks/useShareProject";
import {
  PRODUCTION_STATUSES,
  canShipToMe,
  currentLocation,
  isProductionStatus,
  isRecruitClosed,
} from "@/features/coproduction/lib/status";
import { findPaymentMethod } from "@/features/coproduction/store/paymentMethodStore";
import type { CoproductionDetail as Detail } from "@/features/coproduction/types";
import FollowButton from "@/features/follow/components/FollowButton";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { useCancelTicket } from "@/features/ticket/hooks/useTicketMutations";
import type { BoardingResponse } from "@/shared/api/generated/model";
import BackHeader from "@/shared/components/layout/BackHeader";
import Avatar from "@/shared/components/ui/Avatar";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import ClosedBody from "@/screens/CoproductionDetail/ClosedBody";
import PaymentExpiredBody from "@/screens/CoproductionDetail/PaymentExpiredBody";
import PaymentPendingBody from "@/screens/CoproductionDetail/PaymentPendingBody";
import ProductionBody from "@/screens/CoproductionDetail/ProductionBody";
import useCountryName from "@/shared/hooks/useCountryName";
import { useMyCountryCode } from "@/shared/hooks/useMyCountry";
import { tr, useT } from "@/shared/i18n";

type SheetKind = "boarding" | "waitlist" | "login" | "cancelBoarding" | "cancelWaitlist";

interface Cta {
  label: string;
  active: boolean;
  onPress?: () => void;
  withShare?: boolean;
  cancel?: { label: string; sheet: SheetKind };
}

interface CtaActions {
  open: (sheet: "boarding" | "waitlist") => void;
  share: () => void;
}

function getCta(item: Detail, actions: CtaActions, location: string): Cta {
  if (!canShipToMe(item, location)) {
    return {
      label: "굿즈 제안하기",
      active: true,
      onPress: () => {
        if (!requireLogin("로그인하고 굿즈를 제안해요")) return;
        router.push({ pathname: "/proposal/[artistId]", params: { artistId: item.artistId } });
      },
    };
  }
  if (isRecruitClosed(item)) return { label: "모집이 마감됐어요", active: false };
  if (item.status === "recruiting") {
    return item.boardingNumber
      ? {
          label: "같은 나라 친구 태우기",
          active: true,
          onPress: actions.share,
          cancel: { label: "탑승 취소", sheet: "cancelBoarding" },
        }
      : { label: "탑승하기", active: true, onPress: () => actions.open("boarding") };
  }
  if (item.status === "paying") {
    if (item.waitNumber) {
      return {
        label: tr("대기 중 · {{n}}번", { n: item.waitNumber }),
        active: false,
        withShare: true,
        cancel: { label: "대기 취소", sheet: "cancelWaitlist" },
      };
    }

    return {
      label: tr("대기 탑승하기 · 대기 {{count}}명", { count: item.waitingCount ?? 0 }),
      active: true,
      withShare: true,
      onPress: () => actions.open("waitlist"),
    };
  }
  return { label: "모집이 마감됐어요", active: false };
}

function BottomBar({ item, isGuest }: { item: Detail; isGuest: boolean }) {
  const t = useT();
  const like = useLikeProject(item.id);
  const liked = item.liked ?? false;
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [sheetKey, setSheetKey] = useState(0);
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn) && !isGuest;
  const cancel = useCancelTicket();
  // 현재 위치와 서버 배송 가능 나라 목록 한 가지 기준으로 버튼·안내를 정한다
  const location = currentLocation(item, useMyCountryCode());
  const blocked = !canShipToMe(item, location);
  const countryNameOf = useCountryName();
  const closeSheet = () => setSheet(null);
  const shareProject = useShareProject(item.id);
  const share = () =>
    shareProject(t("JOGAKBO 공동제작 · {{title}} 같이 타요", { title: item.title }));

  const cta = getCta(
    item,
    {
      open: (next) => {
        if (!isLoggedIn) {
          setSheet("login");
          return;
        }
        setSheetKey((prev) => prev + 1);
        setSheet(next);
      },
      share,
    },
    location,
  );
  const showIcons = !blocked && !cta.cancel && !cta.withShare;

  const showResult = (result: BoardingResponse) => {
    closeSheet();
    const params = {
      coproductionId: item.id,
      participationId: String(result.participationId),
    };
    router.push({
      pathname: "/coproductions/boarded/[coproductionId]",
      params: result.type === "WAITING" ? { ...params, type: "waitlist" } : params,
    });
  };
  const { board } = useBoard(showResult);

  const handleConfirm = (input: BoardingInput) =>
    board({
      coproductionId: item.id,
      quantity: input.quantity,
      methodKind: findPaymentMethod(input.paymentMethodId)?.kind ?? "card",
    });

  // 결제 전 탑승·대기 취소
  const cancelMine = () => {
    closeSheet();
    if (cancel.isPending) return;
    const participationId = Number(item.participationId);
    if (!Number.isInteger(participationId) || participationId <= 0) {
      useToastStore.getState().show("뱃표 정보를 불러오지 못했어요");
      return;
    }
    cancel.mutate({ participationId });
  };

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
          {t("우리 나라({{country}})는 아직 갈 수 없어요 · 도착 가능: {{countries}}", {
            country: countryNameOf(location),
            countries: item.shippingCountries
              .map((country) => countryNameOf(country.code))
              .join(" · "),
          })}
        </Text>
      )}
      <View className={`flex-row items-center gap-2 px-4 pt-3 ${cta.cancel ? "pb-1" : "pb-3"}`}>
        {showIcons && (
          <>
            <Pressable
              onPress={() => {
                if (requireLogin("로그인하고 좋아요를 눌러요")) like.mutate(!liked);
              }}
              disabled={like.isPending}
              className="w-12 items-center"
              accessibilityLabel={t("좋아요")}
            >
              <Heart
                size={24}
                color={liked ? colors.terra : colors.ink}
                fill={liked ? colors.terra : "transparent"}
              />
              <Text className="mt-1 text-[12px] text-sub">{item.likeCount}</Text>
            </Pressable>
            <Pressable
              onPress={() => shareProject(t("JOGAKBO 공동제작 · {{title}}", { title: item.title }))}
              className="w-12 items-center"
              accessibilityLabel={t("공유")}
            >
              <Share2 size={24} color={colors.ink} />
              {item.shareCount !== undefined && (
                <Text className="mt-1 text-[12px] text-sub">{item.shareCount}</Text>
              )}
            </Pressable>
          </>
        )}
        {cta.withShare && (
          <Pressable
            onPress={share}
            className="h-[52px] w-[140px] items-center justify-center rounded-[10px] border border-navy bg-card"
          >
            <Text className="font-bold text-[16px] text-navy">공유하기</Text>
          </Pressable>
        )}
        <Pressable
          onPress={cta.onPress}
          disabled={!cta.onPress}
          className={`ml-auto h-[52px] flex-1 items-center justify-center rounded-[10px] ${
            cta.active ? "bg-navy active:bg-navy-pressed" : "bg-[#E5E5E5]"
          }`}
        >
          <Text className={`font-bold text-[16px] ${cta.active ? "text-white" : "text-sub"}`}>
            {cta.label}
          </Text>
        </Pressable>
      </View>
      {cta.cancel && (
        <Pressable
          onPress={() => cta.cancel && setSheet(cta.cancel.sheet)}
          className="items-center pb-3 pt-2"
        >
          <Text className="text-[13px] text-sub underline">{cta.cancel.label}</Text>
        </Pressable>
      )}
      <BoardingSheet
        key={sheetKey}
        visible={sheet === "boarding" || sheet === "waitlist"}
        mode={sheet === "waitlist" ? "waitlist" : "boarding"}
        item={item}
        onClose={closeSheet}
        onConfirm={handleConfirm}
      />
      <LoginRequiredSheet
        visible={sheet === "login"}
        title="로그인하고 탑승해요"
        onClose={closeSheet}
        onLogin={() => {
          closeSheet();
          router.push({ pathname: "/auth/login", params: { back: "1" } });
        }}
        onSignUp={() => {
          closeSheet();
          router.push({ pathname: "/auth/signup", params: { back: "1" } });
        }}
      />
      <ConfirmDialog
        visible={sheet === "cancelBoarding"}
        title="탑승을 취소할까요?"
        description={"결제 전까지는 언제든\n다시 탑승할 수 있어요"}
        confirmLabel="탑승 취소하기"
        onCancel={closeSheet}
        onConfirm={cancelMine}
      />
      <ConfirmDialog
        visible={sheet === "cancelWaitlist"}
        title="대기를 취소할까요?"
        description={"결제 기한 안에는 언제든\n다시 대기할 수 있어요"}
        confirmLabel="대기 취소하기"
        onCancel={closeSheet}
        onConfirm={cancelMine}
      />
    </View>
  );
}

export function DetailBody({
  item,
  isGuest,
  preview = false,
}: {
  item: Detail;
  isGuest: boolean;
  preview?: boolean;
}) {
  const t = useT();
  const [tab, setTab] = useState<DetailTab>("story");
  // 작가 미리보기(목업 배)는 목업 작가 정보로 채운다
  const mockArtist = ARTIST_BY_ID[item.artistId];
  const artist = {
    id: item.artistId,
    name: item.artistName,
    avatar: item.artistAvatar ?? mockArtist?.avatar ?? "",
    verified: item.artistVerified ?? mockArtist?.verified ?? false,
  };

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
            <FollowButton
              artistId={artist.id}
              artistName={artist.name}
              following={item.artistFollowing}
            />
          </View>
          <Text className="mt-4 font-bold text-[22px]">{item.title}</Text>
          <Text className="mt-1 font-bold text-[18px]">
            {item.priceText ?? t("{{price}}원", { price: item.price.toLocaleString("ko-KR") })}
          </Text>
          {item.tiers.length > 0 && (
            <View className="mt-5">
              <PriceTiers tiers={item.tiers} quantity={item.currentQuantity} />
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
            <View className="mt-2">
              <TranslatedText
                className="text-[14px] leading-[21px]"
                text={item.kStory.body}
                original={item.kStory.bodyOriginal}
              />
            </View>
          </View>
        )}
        {tab === "reviews" &&
          (preview ? (
            <ReviewsTab
              reviewSummary={item.reviewSummary}
              reviews={item.reviews}
              artistName={item.artistName}
            />
          ) : (
            <ProjectReviews
              projectId={item.id}
              artistId={item.artistId}
              artistName={item.artistName}
            />
          ))}
        {tab === "inquiries" &&
          (preview ? (
            <InquiryList inquiries={item.inquiries} />
          ) : (
            <ProjectInquiries projectId={item.id} artistName={item.artistName} />
          ))}
      </ScrollView>
      {preview ? (
        <View className="items-center border-t border-line bg-paper px-5 py-4">
          <Text className="text-[13px] text-sub">
            팬에게 보이는 화면 미리보기예요 · 버튼은 눌리지 않아요
          </Text>
        </View>
      ) : (
        <BottomBar item={item} isGuest={isGuest} />
      )}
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

function DetailHeader({ item }: { item: Detail }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const shareProject = useShareProject(item.id);

  return (
    <>
      <BackHeader
        title=""
        right={
          <Pressable onPress={() => setOpen(true)} hitSlop={8} accessibilityLabel={t("더보기")}>
            <Ellipsis size={24} color={colors.ink} />
          </Pressable>
        }
      />
      <MoreSheet
        visible={open}
        onClose={() => setOpen(false)}
        onShare={() => {
          setOpen(false);
          shareProject(t("JOGAKBO 공동제작 · {{title}}", { title: item.title }));
        }}
        onReport={() => {
          setOpen(false);
          router.push({
            pathname: "/coproductions/report/[coproductionId]",
            params: { coproductionId: item.id },
          });
        }}
      />
    </>
  );
}

function DetailSwitch({
  detail,
  isGuest,
  methodsParam,
  paymentParam,
  stageParam,
}: {
  detail: Detail;
  isGuest: boolean;
  methodsParam?: string;
  paymentParam?: string;
  stageParam?: string;
}) {
  const item = detail;

  // 내려간 배는 서버가 최소 정보만 주므로 탑승 여부와 상관없이 안내 화면을 보여 준다
  if (item.closed === "removed" || (item.closed && item.boardingNumber)) {
    return <ClosedBody item={item} />;
  }

  if (isProductionStatus(item.status) && item.boardingNumber) {
    const stage = PRODUCTION_STATUSES.find((status) => status === stageParam) ?? item.status;
    return <ProductionBody item={item} stage={stage} />;
  }

  if (item.status === "paying" && item.boardingNumber) {
    if (paymentParam === "expired" && !item.myPaid) return <PaymentExpiredBody item={item} />;

    return (
      <PaymentPendingBody
        item={item}
        methodsParam={methodsParam}
        cardFailed={paymentParam === "failed"}
      />
    );
  }

  return (
    <View className="flex-1">
      <DetailHeader item={item} />
      <DetailBody item={item} isGuest={isGuest} />
    </View>
  );
}

export default function CoproductionDetail() {
  const {
    coproductionId = "",
    guest,
    methods,
    payment,
    stage,
  } = useLocalSearchParams<{
    coproductionId: string;
    guest?: string;
    methods?: string;
    payment?: string;
    stage?: string;
  }>();
  const { data, error, isLoading } = useCoproductionQuery(coproductionId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      {isLoading ? (
        <>
          <BackHeader title="" />
          <DetailSkeleton />
        </>
      ) : data ? (
        <DetailSwitch
          detail={data}
          isGuest={guest === "1"}
          methodsParam={methods}
          paymentParam={payment}
          stageParam={stage}
        />
      ) : (
        <>
          <BackHeader title="" />
          <View className="flex-1 items-center justify-center">
            <Text className="text-[14px] text-sub">
              {error
                ? getApiErrorMessage(error, "공동제작을 불러오지 못했어요")
                : "공동제작을 찾을 수 없어요"}
            </Text>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
