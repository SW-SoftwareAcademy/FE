import { useMemo } from "react";
import { useArtistAccountStore } from "@/features/artistAccount/store/artistAccountStore";
import type { OwnerProfile } from "@/features/artistAccount/types";
import useArtistProfileQuery from "@/features/artistProfile/hooks/useArtistProfileQuery";
import type { ArtistProfileResponse } from "@/features/artistProfile/types";

export const OWNER_ARTIST_ID = "harin";

export default function useOwnerProfile() {
  const { data, isPending } = useArtistProfileQuery(OWNER_ARTIST_ID);
  const edits = useArtistAccountStore((state) => state.profile);
  const newPosts = useArtistAccountStore((state) => state.posts);

  return useMemo(() => {
    if (!data) return { isPending, profile: undefined, owner: undefined };

    const owner: OwnerProfile = {
      name: data.artist.name,
      romanizedName: data.artist.romanizedName,
      introduction: data.about.introduction.replace(/\n/g, " "),
      worldview: data.about.worldview.replace(/\n/g, " "),
      characters: data.about.keywords,
      genres: data.artist.genres,
      channelUrl: "discord.gg/ha-rin",
      avatar: data.artist.avatar,
      cover: data.coverImage,
      ...edits,
    };

    const profile: ArtistProfileResponse = {
      ...data,
      artist: {
        ...data.artist,
        name: owner.name,
        romanizedName: owner.romanizedName,
        avatar: owner.avatar,
        genres: owner.genres,
      },
      coverImage: owner.cover,
      posts: [...newPosts, ...data.posts],
      about: {
        introduction: owner.introduction,
        worldview: owner.worldview,
        keywords: owner.characters,
      },
    };

    return { isPending, profile, owner };
  }, [data, edits, newPosts, isPending]);
}
