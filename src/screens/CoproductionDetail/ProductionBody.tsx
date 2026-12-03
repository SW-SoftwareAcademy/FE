import { router } from "expo-router";
import { Brush, CreditCard, type LucideIcon, Package, PackageCheck } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import MyTicketCard, { formatShortDate } from "@/features/coproduction/components/MyTicketCard";
import PaymentHeader from "@/features/coproduction/components/PaymentHeader";
import PaymentItemSummary from "@/features/coproduction/components/PaymentItemSummary";
import ProductionStepper from "@/features/coproduction/components/ProductionStepper";
import UpdateTimeline from "@/features/coproduction/components/UpdateTimeline";
import { PRODUCTION_LABEL, productionStep } from "@/features/coproduction/lib/status";
import type { CoproductionDetail, ProductionStatus } from "@/features/coproduction/types";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";

const STAGE_ICON: Record<ProductionStatus, LucideIcon> = {
  paid: CreditCard,
  producing: Brush,
  made: PackageCheck,
  shipped: Package,
};

export default function ProductionBody({
  item,
  stage,
}: {
  item: CoproductionDetail;
  stage: ProductionStatus;
}) {
  const t = useT();
  const shipped = stage === "shipped";
  const myCountry = useMyCountry();
  const StageIcon = STAGE_ICON[stage];
  const updates = [...(shipped && item.shipment ? [item.shipment] : []), ...(item.updates ?? [])];
  const payment = item.myPayment;

  return (
    <View className="flex-1">
      <PaymentHeader title={item.title} projectId={item.id} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        <PaymentItemSummary
          item={item}
          status={
            <View className="flex-row items-center gap-1">
              <StageIcon size={14} color={colors.ink} />
              <Text className="font-bold text-[12px]">
                {shipped
                  ? t("{{status}} · {{country}} 배", {
                      status: t(PRODUCTION_LABEL.shipped),
                      country: t(COUNTRY_LABEL[myCountry]),
                    })
                  : PRODUCTION_LABEL[stage]}
              </Text>
            </View>
          }
        />
        <View className="mt-7">
          <ProductionStepper current={productionStep(stage)} />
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
              badge={t("결제 완료 · {{date}}", { date: formatShortDate(payment.paidAt) })}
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
            router.push({
              pathname: "/tickets/[ticketId]",
              params: { ticketId: item.participationId ?? "" },
            })
          }
          className="h-[52px] items-center justify-center rounded-[10px] bg-navy active:bg-navy-pressed"
        >
          <Text className="font-bold text-[16px] text-white">내 뱃표 보기</Text>
        </Pressable>
      </View>
    </View>
  );
}
