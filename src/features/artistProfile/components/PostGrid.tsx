import { Image } from "expo-image";
import { router } from "expo-router";
import { Layers } from "lucide-react-native";
import { Pressable, View } from "react-native";
import type { ArtistPost } from "@/features/artistProfile/types";

export default function PostGrid({ posts, artistId }: { posts: ArtistPost[]; artistId: string }) {
  return (
    <View className="flex-row flex-wrap gap-1 px-5">
      {posts.map((post) => (
        <Pressable
          key={post.id}
          onPress={() =>
            router.push({
              pathname: "/artists/[artistId]/posts/[postId]",
              params: { artistId, postId: post.id },
            })
          }
          style={{ width: "32.5%", aspectRatio: 1 }}
        >
          <Image
            source={post.images[0]}
            style={{ width: "100%", height: "100%", borderRadius: 4 }}
            contentFit="cover"
            transition={150}
          />
          {post.images.length > 1 && (
            <View className="absolute right-1.5 top-1.5">
              <Layers size={16} color="#FFFFFF" />
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}
