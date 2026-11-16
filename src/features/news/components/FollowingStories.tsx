import { router } from "expo-router";
import { Pressable, ScrollView } from "react-native";
import type { FollowingStory } from "@/features/news/types";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";

const RING = { post: "navy", coproduction: "coral" } as const;

export default function FollowingStories({ stories }: { stories: FollowingStory[] }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-0.5 px-5"
    >
      {stories.map((story) => (
        <Pressable
          key={story.artistId}
          onPress={() =>
            router.push({ pathname: "/artists/[artistId]", params: { artistId: story.artistId } })
          }
          className="w-14 items-center"
        >
          <Avatar source={story.avatar} size={44} ring={story.badge ? RING[story.badge] : "line"} />
          <Text className={`mt-1 text-[12px] ${story.badge ? "font-medium text-ink" : "text-sub"}`}>
            {story.name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
