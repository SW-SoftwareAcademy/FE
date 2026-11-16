import { View } from "react-native";
import type { ArtistAbout } from "@/features/artistProfile/types";
import Text from "@/shared/components/ui/Text";

export default function AboutTab({ about }: { about: ArtistAbout }) {
  return (
    <View className="px-5 pt-4">
      <Text className="font-bold text-[16px]">작가 소개</Text>
      <Text className="mt-2 text-[14px] leading-[21px]">{about.introduction}</Text>
      <Text className="mt-6 font-bold text-[16px]">작품 세계관</Text>
      <Text className="mt-2 text-[14px] leading-[21px]">{about.worldview}</Text>
      {about.keywords.map((keyword) => (
        <View key={keyword.title} className="mt-4 rounded-xl bg-tint/40 px-3.5 py-3">
          <Text className="font-bold text-[16px] text-navy">{keyword.title}</Text>
          <Text className="mt-0.5 text-center text-[12px] text-sub">{keyword.description}</Text>
        </View>
      ))}
    </View>
  );
}
