import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import BackHeader from "@/shared/components/layout/BackHeader";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const REASONS = [
  "다른 사람 캐릭터 도용 의심",
  "AI 생성 이미지 의심",
  "외부 송금 유도",
  "허위 정보",
  "기타",
];
const DETAIL_MAX = 300;

function Radio({ selected }: { selected: boolean }) {
  return (
    <View
      className={`h-5 w-5 items-center justify-center rounded-full border-[1.5px] ${
        selected ? "border-navy bg-navy" : "border-line bg-card"
      }`}
    >
      {selected && <View className="h-2 w-2 rounded-full bg-white" />}
    </View>
  );
}

export default function CoproductionReport() {
  const { coproductionId = "" } = useLocalSearchParams<{ coproductionId: string }>();
  const { data } = useCoproductionQuery(coproductionId);
  const [reason, setReason] = useState<string | null>(null);
  const [detail, setDetail] = useState("");

  const submit = () => {
    if (!reason) return;
    useToastStore.getState().show("신고를 접수했어요 · 결과는 알림으로 알려 드려요");
    if (router.canGoBack()) router.back();
    else
      router.replace({ pathname: "/coproductions/[coproductionId]", params: { coproductionId } });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="신고하기" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        {data ? (
          <View className="mt-2 flex-row items-center gap-3 rounded-xl bg-card px-3 py-3">
            <Image
              source={data.image}
              contentFit={data.imageFit}
              style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: colors.tint }}
            />
            <View className="flex-1">
              <Text className="font-bold text-[15px]">{data.title}</Text>
              <Text className="mt-0.5 text-[12px] text-sub">{data.artistName} 작가 · 공동제작</Text>
            </View>
          </View>
        ) : (
          <View className="mt-2">
            <Skeleton height={64} radius={12} />
          </View>
        )}
        <Text className="mt-7 font-bold text-[18px]">어떤 문제인가요?</Text>
        <View className="mt-3">
          {REASONS.map((label) => {
            const selected = reason === label;

            return (
              <Pressable
                key={label}
                onPress={() => setReason(label)}
                className="flex-row items-center gap-3 border-b border-line py-3.5"
                accessibilityRole="radio"
                accessibilityState={{ selected }}
              >
                <Radio selected={selected} />
                <Text className={`text-[15px] ${selected ? "font-bold" : ""}`}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View className="mt-7 flex-row items-center gap-2">
          <Text className="font-bold text-[15px]">자세한 내용</Text>
          <Text className="text-[13px] text-sub">(선택)</Text>
        </View>
        <TextInput
          value={detail}
          onChangeText={setDetail}
          maxLength={DETAIL_MAX}
          multiline
          placeholder="어떤 점이 문제인지 알려 주세요"
          placeholderTextColor={colors.muted}
          className="mt-3 min-h-[64px] rounded-xl border border-line bg-card px-3.5 py-3 font-regular text-[14px] text-ink"
          style={{ textAlignVertical: "top" }}
        />
        <Text className="mt-2 text-[12px] text-sub">신고한 사람은 작가에게 공개되지 않아요</Text>
      </ScrollView>
      <View className="px-5 pb-3 pt-3">
        <Pressable
          onPress={submit}
          disabled={!reason}
          className={`h-[52px] items-center justify-center rounded-[10px] ${
            reason ? "bg-navy" : "bg-[#E5E5E5]"
          }`}
        >
          <Text className={`font-bold text-[16px] ${reason ? "text-white" : "text-sub"}`}>
            신고하기
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
