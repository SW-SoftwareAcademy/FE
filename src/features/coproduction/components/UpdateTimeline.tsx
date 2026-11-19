import { Image } from "expo-image";
import { ArrowUpRight } from "lucide-react-native";
import { Linking, Pressable, View } from "react-native";
import type { ProductionUpdate } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export default function UpdateTimeline({ updates }: { updates: ProductionUpdate[] }) {
  return (
    <View>
      {updates.map((update, index) => {
        const latest = index === 0;
        const last = index === updates.length - 1;

        return (
          <View key={update.id} className="flex-row">
            <View className="w-6 items-center">
              <View
                className={`mt-[6px] h-2.5 w-2.5 rounded-full ${latest ? "bg-navy" : "bg-line"}`}
              />
              {!last && <View className="mt-1 w-px flex-1 bg-line" />}
            </View>
            <View className={`ml-2 flex-1 ${last ? "" : "pb-7"}`}>
              <View className="flex-row items-center justify-between">
                <Text className="font-bold text-[16px]">{update.title}</Text>
                <Text className="text-[12px] text-sub">{update.date}</Text>
              </View>
              <Text className="mt-1 text-[13px] text-sub">{update.body}</Text>
              {update.image && (
                <Image
                  source={update.image}
                  contentFit="contain"
                  style={{
                    marginTop: 12,
                    width: 200,
                    height: 134,
                    borderRadius: 10,
                    backgroundColor: colors.tint,
                  }}
                />
              )}
              {update.trackingUrl && (
                <View className="mt-3 flex-row">
                  <Pressable
                    onPress={() => update.trackingUrl && Linking.openURL(update.trackingUrl)}
                    className="h-8 flex-row items-center gap-1 rounded-lg border border-navy px-3"
                  >
                    <Text className="font-bold text-[12px] text-navy">배송 조회</Text>
                    <ArrowUpRight size={14} color={colors.navy} />
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
