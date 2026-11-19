import { View } from "react-native";
import Text from "@/shared/components/ui/Text";

const STEPS = ["탑승 모집", "결제", "제작", "발송"];

export default function ProductionStepper({ current }: { current: number }) {
  return (
    <View>
      <View className="h-6 flex-row items-center px-[26px]">
        {STEPS.map((step, index) => {
          const done = index < current;
          const active = index === current;

          return (
            <View
              key={step}
              className={`flex-row items-center ${index < STEPS.length - 1 ? "flex-1" : ""}`}
            >
              {active ? (
                <View className="h-6 w-6 items-center justify-center rounded-full bg-[#D9DCE8]">
                  <View className="h-4 w-4 rounded-full bg-navy" />
                </View>
              ) : (
                <View
                  className={`h-2.5 w-2.5 rounded-full ${
                    done ? "bg-navy" : "border border-line bg-card"
                  }`}
                />
              )}
              {index < STEPS.length - 1 && (
                <View className={`h-[3px] flex-1 ${done ? "bg-navy" : "bg-line"}`} />
              )}
            </View>
          );
        })}
      </View>
      <View className="mt-2 flex-row justify-between">
        {STEPS.map((step, index) => (
          <Text
            key={step}
            className={`w-[64px] text-center text-[12px] ${
              index === current ? "font-bold text-navy" : "text-sub"
            }`}
          >
            {step}
          </Text>
        ))}
      </View>
    </View>
  );
}
