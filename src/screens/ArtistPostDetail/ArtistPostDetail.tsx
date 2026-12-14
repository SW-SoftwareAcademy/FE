import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Share2 } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import PostReactions from "@/features/artistProfile/components/PostReactions";
import useArtistPostQuery from "@/features/artistProfile/hooks/useArtistPostQuery";
import usePostDetailQuery from "@/features/artistProfile/hooks/usePostDetailQuery";
import LinkedItemCard from "@/features/news/components/LinkedItemCard";
import { getApiErrorMessage } from "@/shared/api/apiError";
import { toServerId } from "@/shared/api/serverId";
import BackHeader from "@/shared/components/layout/BackHeader";
import Avatar from "@/shared/components/ui/Avatar";
import CenterButton from "@/shared/components/ui/CenterButton";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import useRelativeTime from "@/shared/hooks/useRelativeTime";
import { shareMessage } from "@/shared/lib/share";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const IMAGE_HEIGHT = 370;

export default function ArtistPostDetail() {
  const { artistId = "", postId = "" } = useLocalSearchParams<{
    artistId: string;
    postId: string;
  }>();
  const isServerPost = toServerId(postId) !== undefined;
  const t = useT();
  const relativeTime = useRelativeTime();
  const detail = usePostDetailQuery(postId);
  // 작가 모드 내 작가 페이지의 목 게시물(숫자 id 가 아님)은 서버 연동 전까지 목으로 보여 준다
  const { data: mockPost } = useArtistPostQuery(isServerPost ? "" : postId);
  const mockArtist = ARTIST_BY_ID[artistId.split("-")[0]] ?? ARTIST_BY_ID.harin;
  const post = isServerPost ? detail.data?.post : mockPost;
  const linked = isServerPost ? detail.data?.linked : undefined;
  const artist = isServerPost
    ? (detail.data?.artist ?? { id: artistId, name: "", avatar: "" })
    : mockArtist;
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);

  if (isServerPost && detail.isError && !detail.data) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
        <BackHeader title="게시물" />
        <View className="items-center gap-4 px-5 pt-16">
          <Text className="text-center text-[14px] text-sub">
            {getApiErrorMessage(detail.error, "게시물을 불러오지 못했어요")}
          </Text>
          <CenterButton label="다시 시도" onPress={() => detail.refetch()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader
        title="게시물"
        right={
          <Pressable
            onPress={() => shareMessage(t("JOGAKBO {{name}} 작가의 게시물", { name: artist.name }))}
            hitSlop={8}
            accessibilityLabel={t("공유")}
          >
            <Share2 size={22} color={colors.ink} />
          </Pressable>
        }
      />
      <FlatList
        data={[0]}
        keyExtractor={(item) => String(item)}
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 24 }}
        renderItem={() => (
          <View>
            <Pressable
              onPress={() =>
                router.push({ pathname: "/artists/[artistId]", params: { artistId: artist.id } })
              }
              className="flex-row items-center gap-2.5 px-5 py-3"
            >
              <Avatar source={artist.avatar} size={36} />
              <View>
                <Text className="font-bold text-[15px]">{artist.name}</Text>
                <Text className="text-[12px] text-sub">
                  {post ? relativeTime(post.createdAt) : ""}
                </Text>
              </View>
            </Pressable>
            {post ? (
              <>
                <View>
                  <FlatList
                    horizontal
                    pagingEnabled
                    data={post.images}
                    keyExtractor={(_, index) => String(index)}
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={(event) =>
                      setPage(Math.round(event.nativeEvent.contentOffset.x / width))
                    }
                    onScroll={(event) =>
                      setPage(Math.round(event.nativeEvent.contentOffset.x / width))
                    }
                    scrollEventThrottle={64}
                    renderItem={({ item }) => (
                      <Image
                        source={item}
                        style={{ width, height: IMAGE_HEIGHT }}
                        contentFit="cover"
                        transition={150}
                      />
                    )}
                  />
                  {post.images.length > 1 && (
                    <View className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-0.5">
                      <Text className="text-[12px] text-white">
                        {page + 1}/{post.images.length}
                      </Text>
                    </View>
                  )}
                </View>
                {post.images.length > 1 && (
                  <View className="mt-2.5 flex-row justify-center gap-1">
                    {post.images.map((_, index) => (
                      <View
                        key={index}
                        className={`h-1.5 w-1.5 rounded-full ${index === page ? "bg-ink" : "bg-line"}`}
                      />
                    ))}
                  </View>
                )}
                <View className="px-5 pt-4">
                  <PostReactions
                    likeCount={post.likeCount}
                    commentCount={post.commentCount}
                    postId={post.id}
                    liked={post.liked}
                  />
                  <View className="mt-4">
                    <TranslatedText
                      className="text-[15px] leading-[23px]"
                      text={post.content}
                      original={post.contentOriginal}
                    />
                  </View>
                  {linked && (
                    <View className="mt-4">
                      <LinkedItemCard item={linked} />
                    </View>
                  )}
                </View>
              </>
            ) : (
              <Skeleton height={IMAGE_HEIGHT} radius={0} />
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}
