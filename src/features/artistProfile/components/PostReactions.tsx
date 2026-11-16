import { Bookmark, Heart, MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface PostReactionsProps {
  likeCount: number;
  commentCount?: number;
}

export default function PostReactions({ likeCount, commentCount }: PostReactionsProps) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <View className="flex-row items-center">
      <Pressable
        onPress={() => setLiked((prev) => !prev)}
        className="flex-row items-center gap-1.5"
        hitSlop={6}
      >
        <Heart
          size={22}
          color={liked ? colors.terra : colors.ink}
          fill={liked ? colors.terra : "transparent"}
        />
        <Text className="text-[13px] text-sub">{likeCount + (liked ? 1 : 0)}</Text>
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
        accessibilityLabel="저장"
      >
        <Bookmark size={22} color={colors.ink} fill={saved ? colors.ink : "transparent"} />
      </Pressable>
    </View>
  );
}
