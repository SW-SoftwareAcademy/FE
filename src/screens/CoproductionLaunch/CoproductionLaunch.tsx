import { router, useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LaunchScene, {
  getLaunchPhase,
  useLaunchClock,
} from "@/features/coproduction/components/LaunchScene";
import useCoproductionQuery from "@/features/coproduction/hooks/useCoproductionQuery";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { shareMessage } from "@/shared/lib/share";
import { useT } from "@/shared/i18n";

const close = () => (router.canGoBack() ? router.back() : router.replace("/coproduction"));

function LaunchBody({ detail: item }: { detail: CoproductionDetail }) {
  const t = useT();
  const { elapsed, skip } = useLaunchClock();
  const phase = getLaunchPhase(elapsed);
  const total = item.totalPeople ?? item.participantCount;
  const caption =
    phase === "waiting"
      ? t("{{total}}명 중 {{paid}}명 결제 · 1명 남음", { total, paid: total - 1 })
      : phase === "allPaid"
        ? t("{{total}}명 모두 결제했어요", { total })
        : "출항했어요 · 제작이 확정됐어요";

  return (
    <View className="flex-1 px-5">
      <View className="h-14 items-end justify-center">
        {phase !== "launched" && (
          <Pressable onPress={skip} hitSlop={8}>
            <Text className="text-[14px] text-sub underline">건너뛰기</Text>
          </Pressable>
        )}
      </View>
      <View className="mt-4">
        <LaunchScene elapsed={elapsed} />
      </View>
      <Text className="mt-8 text-center font-bold text-[22px]">{caption}</Text>
      {phase === "launched" && (
        <>
          <Text className="mt-3 text-center text-[15px] leading-[24px]">
            {t("작가님이 제작을 시작해요\n소식은 알림으로 알려드려요")}
          </Text>
          <View className="mt-7 items-center rounded-[14px] bg-tint px-4 py-4">
            <Text className="font-bold text-[15px]">
              {t("{{title}} · {{total}}명 모두 결제 완료", { title: item.title, total })}
            </Text>
            <Text className="mt-1 text-[13px] text-sub">
              {t("내 뱃표 No.{{n}} · 예상 발송 {{date}}", {
                n: item.boardingNumber,
                date: item.shipStartDate,
              })}
            </Text>
          </View>
        </>
      )}
      <View className="mt-auto gap-3 pb-5">
        <Pressable
          onPress={() =>
            shareMessage(
              t("JOGAKBO 공동제작 · {{title}} 출항했어요 · 내 뱃표 No.{{n}}", {
                title: item.title,
                n: item.boardingNumber,
              }),
            )
          }
          className="h-12 items-center justify-center rounded-[10px] border border-navy bg-card"
        >
          <Text className="font-bold text-[15px] text-navy">뱃표 공유하기</Text>
        </Pressable>
        <Pressable
          onPress={close}
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
        >
          <Text className="font-bold text-[16px] text-white">확인</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function CoproductionLaunch() {
  const { coproductionId = "" } = useLocalSearchParams<{ coproductionId: string }>();
  const { data, isPending } = useCoproductionQuery(coproductionId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      {isPending ? (
        <View className="px-5 pt-[72px]">
          <Skeleton height={260} radius={14} />
        </View>
      ) : data ? (
        <LaunchBody detail={data} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-[14px] text-sub">공동제작을 찾을 수 없어요</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
