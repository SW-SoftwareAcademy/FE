import { Image } from "expo-image";
import { router } from "expo-router";
import { Image as ImageIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";
import PostReactions from "@/features/artistProfile/components/PostReactions";
import type { ArtistPost } from "@/features/artistProfile/types";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import useRelativeTime from "@/shared/hooks/useRelativeTime";
import { colors } from "@/shared/theme/colors";

export default function PostListItem({ post, artistId }: { post: ArtistPost; artistId: string }) {
  const relativeTime = useRelativeTime();
  return (
    <View className="gap-3 px-5 pb-8">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <ImageIcon size={16} color={colors.sub} />
          <Text className="font-medium text-[13px] text-sub">게시물</Text>
        </View>
        <Text className="text-[12px] text-sub">{relativeTime(post.createdAt)}</Text>
      </View>
      {post.images.length > 0 && (
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/artists/[artistId]/posts/[postId]",
              params: { artistId, postId: post.id },
            })
          }
        >
          <Image
            source={post.images[0]}
            style={{ width: "100%", height: 260, borderRadius: 12 }}
            contentFit="cover"
            transition={150}
          />
        </Pressable>
      )}
      <TranslatedText
        className="text-[14px] leading-[21px]"
        text={post.content}
        original={post.contentOriginal}
      />
      <PostReactions likeCount={post.likeCount} postId={post.id} liked={post.liked} />
    </View>
  );
}
