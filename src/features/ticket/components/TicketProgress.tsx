import { View } from "react-native";
import type { CoproductionStatus } from "@/features/coproduction/types";
import type { TicketMeta, TicketStatus, TicketStepKey } from "@/features/ticket/types";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

const STEP_KEYS: TicketStepKey[] = [
  "boarded",
  "goal",
  "paid",
  "launched",
  "producing",
  "shippedOut",
  "arrived",
  "delivering",
];

const CURRENT_STEP: Partial<Record<TicketStatus, TicketStepKey>> = {
  boarding: "goal",
  paymentDue: "paid",
  waiting: "paid",
  awaitingLaunch: "launched",
  launched: "delivering",
};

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

const AWAITING_STEP: Partial<Record<CoproductionStatus, TicketStepKey>> = {
  paying: "launched",
  paid: "producing",
  producing: "producing",
  made: "shippedOut",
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
  const currentKey =
    meta.currentStep ??
    (status === "awaitingLaunch" ? AWAITING_STEP[itemStatus] : CURRENT_STEP[status]);
  const currentIndex =
    status === "received" ? STEP_KEYS.length : currentKey ? STEP_KEYS.indexOf(currentKey) : 0;

  return (
    <View>
      {STEP_KEYS.map((key, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        const last = index === STEP_KEYS.length - 1;
        const date = current ? (meta.departedLabel ?? meta.steps?.[key]) : meta.steps?.[key];

        return (
          <View key={key} className="h-[42px] flex-row">
            <View className="w-6 items-center">
              {!last && (
                <View
                  className={`absolute top-[21px] h-[42px] w-px ${
                    index < currentIndex ? "bg-navy" : "bg-line"
                  }`}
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
