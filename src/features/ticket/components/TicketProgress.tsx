import { View } from "react-native";
import type { CoproductionStatus } from "@/features/coproduction/types";
import type { TicketMeta, TicketStatus, TicketStepKey } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

import { toProgressSteps } from "@/features/ticket/lib/ticketProgress";

const getLabel = (key: TicketStepKey, country: string, t: ReturnType<typeof useT>) => {
  const labels: Record<TicketStepKey, string> = {
    boarded: "탑승",
    goal: "목표 달성",
    paid: "결제",
    launched: "출항",
    producing: "제작",
    shippedOut: t("{{country}} 배 발송", { country: t(country) }),
    arrived: t("{{country}} 물류센터 도착", { country: t(country) }),
    delivering: "우리 집으로 배송 중",
  };

  return labels[key];
};

interface TicketProgressProps {
  status: TicketStatus;
  itemStatus: CoproductionStatus;
  meta: TicketMeta;
  // 뱃표 도착 나라 이름 (발송 · 물류센터 단계 문구)
  country: string;
}

export default function TicketProgress({ status, itemStatus, meta, country }: TicketProgressProps) {
  const t = useT();
  const steps = toProgressSteps(status, itemStatus, meta);

  return (
    <View>
      {steps.map(({ key, done, current, date }, index) => {
        const last = index === steps.length - 1;

        return (
          <View key={key} className="h-[42px] flex-row">
            <View className="w-6 items-center">
              {!last && (
                <View
                  className={`absolute top-[21px] h-[42px] w-px ${done ? "bg-navy" : "bg-line"}`}
                />
              )}
              <View className="h-[42px] items-center justify-center">
                {current ? (
                  <View className="h-6 w-6 items-center justify-center rounded-full bg-[#D9DCE8]">
                    <View className="h-4 w-4 rounded-full bg-navy" />
                  </View>
                ) : (
                  <View
                    className={`h-2.5 w-2.5 rounded-full ${
                      done ? "bg-navy" : "border border-line bg-paper"
                    }`}
                  />
                )}
              </View>
            </View>
            <View className="ml-3 flex-1 flex-row items-center">
              <Text
                className={`text-[15px] ${
                  current ? "font-bold text-navy" : done ? "text-ink" : "text-sub"
                }`}
              >
                {getLabel(key, country, t)}
              </Text>
              {current && (
                <View className="ml-2 rounded bg-[#E3E6F0] px-1.5 py-0.5">
                  <Text className="font-bold text-[11px] text-navy">지금</Text>
                </View>
              )}
              <View className="flex-1" />
              {(done || current) && date && <Text className="text-[12px] text-sub">{date}</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}
