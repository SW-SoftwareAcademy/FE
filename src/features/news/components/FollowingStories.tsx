import { router } from "expo-router";
import { Pressable, ScrollView } from "react-native";
import type { FollowingStory } from "@/features/news/types";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";

const RING = { post: "navy", coproduction: "coral" } as const;

// 원(44 + 테두리) 칸 60 · 칸 사이 10. 이름은 칸 너비 안에서 한 줄 (길면 말줄임)
export default function FollowingStories({ stories }: { stories: FollowingStory[] }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2.5 px-5"
    >
      {stories.map((story) => (
        <Pressable
          key={story.artistId}
          onPress={() =>
            router.push({ pathname: "/artists/[artistId]", params: { artistId: story.artistId } })
          }
          className="w-[60px] items-center"
        >
          <Avatar source={story.avatar} size={44} ring={story.badge ? RING[story.badge] : "line"} />
          <Text
            className={`mt-1.5 w-full text-center text-[12px] ${story.badge ? "font-medium text-ink" : "text-sub"}`}
            numberOfLines={1}
          >
            {story.name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
