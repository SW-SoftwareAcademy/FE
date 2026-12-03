import { View } from "react-native";
import type { ArtistAbout } from "@/features/artistProfile/types";
import Text from "@/shared/components/ui/Text";
import TranslatedText from "@/shared/components/ui/TranslatedText";

export default function AboutTab({ about }: { about: ArtistAbout }) {
  return (
    <View className="px-5 pt-4">
      <Text className="font-bold text-[16px]">작가 소개</Text>
      <View className="mt-2">
        <TranslatedText
          className="text-[14px] leading-[21px]"
          text={about.introduction}
          original={about.introductionOriginal}
        />
      </View>
      <Text className="mt-6 font-bold text-[16px]">작품 세계관</Text>
      <View className="mt-2">
        <TranslatedText
          className="text-[14px] leading-[21px]"
          text={about.worldview}
          original={about.worldviewOriginal}
        />
      </View>
      {about.keywords.map((keyword) => (
        <View key={keyword.title} className="mt-4 rounded-xl bg-tint/40 px-3.5 py-3">
          <Text className="font-bold text-[16px] text-navy">{keyword.title}</Text>
          <View className="mt-0.5">
            <TranslatedText
              className="text-center text-[12px] text-sub"
              text={keyword.description}
              original={keyword.descriptionOriginal}
              noteClassName="justify-center"
            />
          </View>
        </View>
      ))}
    </View>
  );
}
