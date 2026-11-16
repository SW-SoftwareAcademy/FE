import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Share2 } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ARTIST_BY_ID } from "@/features/artist/api/artistMock";
import PostReactions from "@/features/artistProfile/components/PostReactions";
import useArtistPostQuery from "@/features/artistProfile/hooks/useArtistPostQuery";
import BackHeader from "@/shared/components/layout/BackHeader";
import Avatar from "@/shared/components/ui/Avatar";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { formatRelativeTime } from "@/shared/lib/format";
import { shareMessage } from "@/shared/lib/share";
import { colors } from "@/shared/theme/colors";

const IMAGE_HEIGHT = 370;

export default function ArtistPostDetail() {
  const { artistId = "", postId = "" } = useLocalSearchParams<{
    artistId: string;
    postId: string;
  }>();
  const { data: post } = useArtistPostQuery(postId);
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const artist = ARTIST_BY_ID[artistId.split("-")[0]] ?? ARTIST_BY_ID.harin;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader
        title="게시물"
        right={
          <Pressable
            onPress={() => shareMessage(`JOGAKBO ${artist.name} 작가의 게시물`)}
            hitSlop={8}
            accessibilityLabel="공유"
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
                  {post ? formatRelativeTime(post.createdAt) : ""}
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
                  <PostReactions likeCount={post.likeCount} commentCount={post.commentCount} />
                  <Text className="mt-4 text-[15px] leading-[23px]">{post.content}</Text>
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
