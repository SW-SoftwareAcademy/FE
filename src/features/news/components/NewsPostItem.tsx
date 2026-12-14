import { Image } from "expo-image";
import { router } from "expo-router";
import { Heart, MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import usePostLike from "@/features/artistProfile/hooks/usePostLike";
import LinkedItemCard from "@/features/news/components/LinkedItemCard";
import type { NewsPost } from "@/features/news/types";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";
import useRelativeTime from "@/shared/hooks/useRelativeTime";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const MULTI_IMAGE_GAP = 10;

function PostImages({
  images,
  fit = "cover",
}: {
  images: NewsPost["images"];
  fit?: NewsPost["imageFit"];
}) {
  const [contentWidth, setContentWidth] = useState(0);

  if (images.length === 0) return null;

  if (images.length === 1) {
    return (
      <Image
        source={images[0]}
        style={{
          width: "100%",
          height: 200,
          borderRadius: 12,
          backgroundColor: fit === "contain" ? colors.tint : undefined,
        }}
        contentFit={fit}
        transition={150}
      />
    );
  }

  // 여러 장이면 두 장씩 보이게 두고 옆으로 넘겨 나머지를 본다
  const imageWidth = (contentWidth - MULTI_IMAGE_GAP) / 2;
  return (
    <View onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: MULTI_IMAGE_GAP }}
      >
        {images.map((image, index) => (
          <Image
            key={index}
            source={image}
            style={{ width: imageWidth > 0 ? imageWidth : 0, height: 140, borderRadius: 12 }}
            contentFit="cover"
            transition={150}
          />
        ))}
      </ScrollView>
    </View>
  );
}

export default function NewsPostItem({ post }: { post: NewsPost }) {
  const t = useT();
  const relativeTime = useRelativeTime();
  const like = usePostLike(post.id, { liked: post.liked ?? false, likeCount: post.likeCount });

  return (
    <View className="gap-3 px-5 pb-6">
      <Pressable
        onPress={() =>
          router.push({ pathname: "/artists/[artistId]", params: { artistId: post.artistId } })
        }
        className="flex-row items-center gap-3"
      >
        <Avatar source={post.artistAvatar} size={32} />
        <View>
          <Text className="font-bold text-[14px]">{post.artistName}</Text>
          <Text className="text-[12px] text-sub">{relativeTime(post.createdAt)}</Text>
        </View>
      </Pressable>
      <TranslatedText
        className="text-[15px] leading-[23px]"
        text={post.content}
        original={post.contentOriginal}
      />
      <PostImages images={post.images} fit={post.imageFit} />
      {post.linked && <LinkedItemCard item={post.linked} />}
      <View className="flex-row items-center gap-4">
        <Pressable
          onPress={like.toggle}
          className="flex-row items-center gap-1.5"
          hitSlop={6}
          accessibilityLabel={t(like.liked ? "좋아요 취소" : "좋아요")}
        >
          <Heart
            size={18}
            color={like.liked ? colors.terra : colors.sub}
            fill={like.liked ? colors.terra : "transparent"}
          />
          <Text className="text-[13px] text-sub">{like.likeCount}</Text>
        </Pressable>
        <View className="flex-row items-center gap-1.5">
          <MessageCircle size={18} color={colors.sub} />
          <Text className="text-[13px] text-sub">{post.commentCount}</Text>
        </View>
      </View>
    </View>
  );
}
