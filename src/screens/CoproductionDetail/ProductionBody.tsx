import { router } from "expo-router";
import { Brush, Package } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import MyTicketCard, { formatShortDate } from "@/features/coproduction/components/MyTicketCard";
import PaymentHeader from "@/features/coproduction/components/PaymentHeader";
import PaymentItemSummary from "@/features/coproduction/components/PaymentItemSummary";
import ProductionStepper from "@/features/coproduction/components/ProductionStepper";
import UpdateTimeline from "@/features/coproduction/components/UpdateTimeline";
import type { CoproductionDetail } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL, MY_COUNTRY } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";

export default function ProductionBody({
  item,
  shipped,
}: {
  item: CoproductionDetail;
  shipped: boolean;
}) {
  const updates = [...(shipped && item.shipment ? [item.shipment] : []), ...(item.updates ?? [])];
  const payment = item.myPayment;

  return (
    <View className="flex-1">
      <PaymentHeader title={item.title} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        <PaymentItemSummary
          item={item}
          status={
            <View className="flex-row items-center gap-1">
              {shipped ? (
                <Package size={14} color={colors.ink} />
              ) : (
                <Brush size={14} color={colors.ink} />
              )}
              <Text className="font-bold text-[12px]">
                {shipped ? `발송 완료 · ${COUNTRY_LABEL[MY_COUNTRY]} 배` : "제작 중"}
              </Text>
            </View>
          }
        />
        <View className="mt-7">
          <ProductionStepper current={shipped ? 3 : 2} />
        </View>
        <Text className="mt-9 font-bold text-[17px]">작가 소식</Text>
        <View className="mt-4">
          <UpdateTimeline updates={updates} />
        </View>
        {payment && (
          <View className="mt-8">
            <MyTicketCard
              boardingNumber={item.boardingNumber}
              amount={payment.amount}
              badge={`결제 완료 · ${formatShortDate(payment.paidAt)}`}
            />
          </View>
        )}
      </ScrollView>
      <View
        className="bg-paper px-4 pb-3 pt-3"
        style={{
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: -2 },
          elevation: 6,
        }}
      >
        <Pressable
          onPress={() =>
            router.push({ pathname: "/tickets/[ticketId]", params: { ticketId: item.id } })
          }
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy"
        >
          <Text className="font-bold text-[16px] text-white">내 뱃표 보기</Text>
        </Pressable>
      </View>
    </View>
  );
}
