import { useLocalSearchParams } from "expo-router";
import { ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShipSummary } from "@/features/shipManage/components/ShipParts";
import useManagedShip from "@/features/shipManage/hooks/useManagedShip";
import { splitPaid, sumPassengers } from "@/features/shipManage/lib/shipState";
import type { Shipment } from "@/features/shipManage/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import { FormInput } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const CARRIERS = ["우체국 EMS", "DHL", "FedEx", "UPS", "CJ대한통운 국제특송"];

const EMPTY: Shipment = { carrier: "", tracking: "", link: "", shipped: false };

const isFilled = (shipment: Shipment) => Boolean(shipment.carrier && shipment.tracking.trim());

export default function ArtistShipShipping() {
  const { shipId } = useLocalSearchParams<{ shipId: string }>();
  const managed = useManagedShip(shipId);
  const showToast = useToastStore((state) => state.show);
  const [drafts, setDrafts] = useState<Partial<Record<ArrivalCountry, Shipment>>>({});
  const [carrierFor, setCarrierFor] = useState<ArrivalCountry | null>(null);
  const [confirmFor, setConfirmFor] = useState<ArrivalCountry | null>(null);

  if (!managed) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
        <BackHeader title="발송 처리" />
      </SafeAreaView>
    );
  }

  const { ship, title, image, change, update } = managed;
  const { paid } = splitPaid(ship.passengers);
  const shipmentOf = (code: ArrivalCountry): Shipment =>
    change.shipments?.[code] ?? drafts[code] ?? EMPTY;
  const setDraft = (code: ArrivalCountry, patch: Partial<Shipment>) =>
    setDrafts((prev) => ({ ...prev, [code]: { ...shipmentOf(code), ...patch } }));

  const pending = ship.countries.filter((country) => !shipmentOf(country.code).shipped);
  const next = pending.find((country) => isFilled(shipmentOf(country.code))) ?? pending[0];
  const confirmCountry = confirmFor
    ? sumPassengers(ship.passengers.filter((item) => item.country === confirmFor && item.paid))
    : null;

  const countriesLabel = ship.countries.map((country) => COUNTRY_LABEL[country.code]).join(" · ");

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="발송 처리" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <ShipSummary
          image={image}
          status={ship.status}
          title={title}
          sub={`₩${ship.price.toLocaleString("ko-KR")} · ${paid.quantity}개 · ${countriesLabel}`}
        />
        {ship.countries.map((country) => {
          const shipment = shipmentOf(country.code);
          const total = sumPassengers(
            ship.passengers.filter((item) => item.country === country.code && item.paid),
          );
          const label = COUNTRY_LABEL[country.code];
          return (
            <View key={country.code} className="mt-8">
              <View className="flex-row items-center justify-between">
                <Text className="font-bold text-[16px]">
                  {label} 배 · {total.people}명 · {total.quantity}개
                </Text>
                <Text
                  className={`text-[13px] ${shipment.shipped || isFilled(shipment) ? "font-medium text-navy" : "text-sub"}`}
                >
                  {shipment.shipped ? "발송 완료" : isFilled(shipment) ? "입력 완료" : "입력 전"}
                </Text>
              </View>
              <Text className="mt-1 text-[12px] text-sub">받는 곳 · {country.receiver}</Text>
              {shipment.shipped ? (
                <View className="mt-3 rounded-xl bg-tint px-4 py-3">
                  <Text className="text-[14px]">
                    {shipment.carrier} · {shipment.tracking}
                  </Text>
                  {shipment.link ? (
                    <Text className="mt-0.5 text-[12px] text-sub" numberOfLines={1}>
                      {shipment.link}
                    </Text>
                  ) : null}
                </View>
              ) : (
                <>
                  <View className="mt-3 flex-row gap-2">
                    <Pressable
                      onPress={() => setCarrierFor(country.code)}
                      className="h-12 w-[128px] flex-row items-center justify-between rounded-xl border border-line bg-card px-3"
                      accessibilityRole="button"
                      accessibilityLabel={`${label} 택배사 고르기`}
                    >
                      <Text
                        className={`text-[14px] ${shipment.carrier ? "text-ink" : "text-sub"}`}
                        numberOfLines={1}
                      >
                        {shipment.carrier || "택배사"}
                      </Text>
                      <ChevronDown size={18} color={colors.sub} />
                    </Pressable>
                    <FormInput
                      value={shipment.tracking}
                      onChangeText={(tracking) => setDraft(country.code, { tracking })}
                      placeholder="송장 번호"
                      className="flex-1"
                      accessibilityLabel={`${label} 송장 번호`}
                    />
                  </View>
                  <FormInput
                    value={shipment.link}
                    onChangeText={(link) => setDraft(country.code, { link })}
                    placeholder="배송 조회 링크 (선택)"
                    className="mt-2"
                    accessibilityLabel={`${label} 배송 조회 링크`}
                  />
                </>
              )}
            </View>
          );
        })}
        <Text className="mt-6 text-[12px] text-sub">
          입력한 송장은 그 나라 배 탑승자의 뱃표에 배송 조회 링크로 보여요
        </Text>
      </ScrollView>

      {next && (
        <View className="px-5 pb-3 pt-2">
          <Button
            label={`${COUNTRY_LABEL[next.code]} 배 발송 완료 처리`}
            disabled={!isFilled(shipmentOf(next.code))}
            onPress={() => setConfirmFor(next.code)}
          />
        </View>
      )}

      <BottomSheet visible={carrierFor !== null} onClose={() => setCarrierFor(null)}>
        <Text className="font-bold text-[18px]">택배사</Text>
        <View className="mt-3">
          {CARRIERS.map((carrier) => (
            <Pressable
              key={carrier}
              onPress={() => {
                if (carrierFor) setDraft(carrierFor, { carrier });
                setCarrierFor(null);
              }}
              className="h-12 justify-center"
              accessibilityRole="button"
            >
              <Text className="text-[15px]">{carrier}</Text>
            </Pressable>
          ))}
        </View>
      </BottomSheet>

      <ConfirmDialog
        visible={confirmFor !== null}
        title={confirmFor ? `${COUNTRY_LABEL[confirmFor]} 배를 발송 완료로 바꿀까요` : ""}
        description={`탑승자 ${confirmCountry?.people ?? 0}명에게 발송 알림과 배송 조회 링크가 가요\n바꾼 뒤에는 되돌릴 수 없어요`}
        confirmLabel="발송 완료"
        onCancel={() => setConfirmFor(null)}
        onConfirm={() => {
          if (!confirmFor) return;
          const shipped = { ...shipmentOf(confirmFor), shipped: true };
          const allDone = pending.every((country) => country.code === confirmFor);
          update({
            shipments: { [confirmFor]: shipped },
            ...(allDone && { status: "shipped" as const }),
          });
          showToast(
            allDone
              ? "모든 나라 배를 보냈어요 · 발송 완료로 바뀌었어요"
              : `${COUNTRY_LABEL[confirmFor]} 배 탑승자에게 발송 알림을 보냈어요`,
          );
          setConfirmFor(null);
        }}
      />
    </SafeAreaView>
  );
}
