import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { BookOpen, Plus } from "lucide-react-native";
import { useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { filledRequiredCount, REQUIRED_FIELD_COUNT } from "@/features/guide/lib/guideResult";
import { useGuideStore } from "@/features/guide/store/guideStore";
import type { GuidePlanStatus, GuideRecord } from "@/features/guide/types";
import { useUnreadNotificationCount } from "@/features/notification/store/notificationListStore";
import { useShipRegisterStore } from "@/features/shipRegister/store/shipRegisterStore";
import StudioStatusPill from "@/features/studio/components/StudioStatusPill";
import MainHeader from "@/shared/components/layout/MainHeader";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { TAB_BAR_HEIGHT } from "@/shared/constants/layout";
import { colors } from "@/shared/theme/colors";

type Filter = "all" | GuidePlanStatus;

const STATUS_LABEL: Record<GuidePlanStatus, string> = { draft: "작성 중", done: "분석 완료" };
const STATUS_TONE: Record<GuidePlanStatus, { bg: string; text: string }> = {
  draft: { bg: "#F3EEDF", text: "#22201C" },
  done: { bg: "#E6E8F1", text: "#3F4A7C" },
};

function GuideRow({ record, registered }: { record: GuideRecord; registered: boolean }) {
  const { input } = record;
  const goods = input.goodsType ? GOODS_TYPE_LABEL[input.goodsType] : "굿즈 미정";
  const done = record.status === "done";
  const detail = done
    ? [
        input.countries.map((code) => COUNTRY_LABEL[code]).join(" · "),
        registered ? "공동제작 등록함" : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : `${REQUIRED_FIELD_COUNT}칸 중 ${filledRequiredCount(input)}칸 입력`;
  const open = () =>
    done
      ? router.push(`/artist/plan/${record.id}`)
      : router.push({ pathname: "/artist/plan/new", params: { planId: record.id } });

  return (
    <View className="flex-row items-center py-4">
      {record.image !== undefined ? (
        <Image source={record.image} style={{ width: 72, height: 72, borderRadius: 10 }} />
      ) : (
        <View className="h-[72px] w-[72px] items-center justify-center rounded-[10px] bg-tint">
          <BookOpen size={26} color={colors.sub} />
        </View>
      )}
      <View className="ml-4 flex-1">
        <View className="flex-row items-center gap-1.5">
          <StudioStatusPill
            label={STATUS_LABEL[record.status]}
            bg={STATUS_TONE[record.status].bg}
            color={STATUS_TONE[record.status].text}
          />
          <Text className="text-[13px] text-sub">{record.updatedAt}</Text>
        </View>
        <Text className="mt-1 font-bold text-[15px]" numberOfLines={1}>
          {input.artworkTitle || "이름 없는 기획"} · {goods}
        </Text>
        <Text className="mt-0.5 font-bold text-[13px]" numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <Pressable
        onPress={open}
        className="ml-3 h-[34px] items-center justify-center rounded-full bg-[#EFE9DC] px-3"
        accessibilityRole="button"
        accessibilityLabel={`${input.artworkTitle} ${done ? "결과 보기" : "이어 쓰기"}`}
      >
        <Text className="font-medium text-[13px]">{done ? "결과 보기" : "이어 쓰기"}</Text>
      </Pressable>
    </View>
  );
}

export default function ArtistGuideList() {
  const { mock } = useLocalSearchParams<{ mock?: "empty" }>();
  const allRecords = useGuideStore((state) => state.records);
  const records = useMemo(() => (mock === "empty" ? [] : allRecords), [mock, allRecords]);
  const registeredPlanIds = useShipRegisterStore((state) => state.registeredPlanIds);
  const unreadCount = useUnreadNotificationCount();
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(
    () => ({
      all: records.length,
      draft: records.filter((record) => record.status === "draft").length,
      done: records.filter((record) => record.status === "done").length,
    }),
    [records],
  );
  const visible = records.filter((record) => filter === "all" || record.status === filter);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <MainHeader showCountry={false} notificationCount={unreadCount} />
      <View className="px-5 pt-3">
        <Text className="font-bold text-[22px]">조각비책</Text>
        <Text className="mt-1 text-[13px] leading-[20px] text-sub">
          {"작품과 굿즈 계획을 검토받은 기록이에요\n쓰다 만 기획은 이어서 쓸 수 있어요"}
        </Text>
        {records.length > 0 && (
          <View className="mt-4 flex-row gap-2">
            {(["all", "draft", "done"] as Filter[]).map((key) => (
              <Chip
                key={key}
                label={`${key === "all" ? "전체" : STATUS_LABEL[key]} ${counts[key]}`}
                selected={filter === key}
                onPress={() => setFilter(key)}
              />
            ))}
          </View>
        )}
      </View>
      {records.length === 0 ? (
        <View className="flex-1 items-center justify-center px-5 pb-24">
          <Text className="font-medium text-[17px]">아직 받은 비책이 없어요</Text>
          <Text className="mt-1.5 text-center text-[14px] leading-[22px] text-sub">
            {"작품과 굿즈 계획을 쓰면\n어느 나라에 어떻게 팔면 좋을지 알려 드려요"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <GuideRow record={item} registered={registeredPlanIds.includes(item.id)} />
          )}
          ItemSeparatorComponent={() => <View className="h-px bg-line" />}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingTop: 8,
            paddingBottom: TAB_BAR_HEIGHT + 80,
          }}
        />
      )}
      <Pressable
        onPress={() => router.push("/artist/plan/new")}
        className="absolute right-5 h-[45px] flex-row items-center gap-1 rounded-full bg-navy pl-3.5 pr-4"
        style={{
          bottom: TAB_BAR_HEIGHT - 10,
          shadowColor: "#000",
          shadowOpacity: 0.25,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
        }}
        accessibilityRole="button"
      >
        <Plus size={24} color="#FFFFFF" />
        <Text className="font-bold text-[16px] text-white">새 기획</Text>
      </Pressable>
    </SafeAreaView>
  );
}
