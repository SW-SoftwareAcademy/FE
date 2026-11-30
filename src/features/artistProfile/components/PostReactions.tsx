import { Bookmark, Heart, MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import usePostLike from "@/features/artistProfile/hooks/usePostLike";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

interface PostReactionsProps {
  likeCount: number;
  commentCount?: number;
  // 서버 게시물이면 좋아요를 서버에 보낸다
  postId?: string;
  liked?: boolean;
}

export default function PostReactions({
  likeCount,
  commentCount,
  postId,
  liked = false,
}: PostReactionsProps) {
  const t = useT();
  const like = usePostLike(postId, { liked, likeCount });
  // 저장은 서버 API 가 없어 화면 안에서만 토글한다
  const [saved, setSaved] = useState(false);

  return (
    <View className="flex-row items-center">
      <Pressable
        onPress={like.toggle}
        className="flex-row items-center gap-1.5"
        hitSlop={6}
        accessibilityLabel={t(like.liked ? "좋아요 취소" : "좋아요")}
      >
        <Heart
          size={22}
          color={like.liked ? colors.terra : colors.ink}
          fill={like.liked ? colors.terra : "transparent"}
        />
        <Text className="text-[13px] text-sub">{like.likeCount}</Text>
      </Pressable>
      {commentCount !== undefined && (
        <View className="ml-4 flex-row items-center gap-1.5">
          <MessageCircle size={22} color={colors.ink} />
          <Text className="text-[13px] text-sub">{commentCount}</Text>
        </View>
      )}
      <Pressable
        onPress={() => setSaved((prev) => !prev)}
        className="ml-auto"
        hitSlop={6}
        accessibilityLabel={t("저장")}
      >
        <Bookmark size={22} color={colors.ink} fill={saved ? colors.ink : "transparent"} />
      </Pressable>
    </View>
  );
}
