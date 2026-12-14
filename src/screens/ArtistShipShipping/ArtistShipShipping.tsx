import { useLocalSearchParams } from "expo-router";
import { ChevronDown, Copy } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShipSummary } from "@/features/shipManage/components/ShipParts";
import useManagedShip, { useShipCountry } from "@/features/shipManage/hooks/useManagedShip";
import { shipmentStateOf, shipmentTargets } from "@/features/shipManage/lib/shipmentTargets";
import {
  isShipmentReady,
  shipmentErrorMessage,
  shipmentInputErrors,
} from "@/features/shipManage/lib/shipmentInput";
import type { Shipment } from "@/features/shipManage/types";
import type { ArrivalCountry } from "@/features/shipRegister/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import { FormInput } from "@/shared/components/ui/FormSection";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { copyText } from "@/shared/lib/copyText";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const CARRIERS = ["우체국 EMS", "DHL", "FedEx", "UPS", "CJ대한통운 국제특송"];

const EMPTY: Shipment = { carrier: "", tracking: "", link: "", shipped: false };

// 택배사 · 송장 번호가 있고 길이 · 조회 링크 형식이 맞아야 입력 완료
const isFilled = isShipmentReady;

export default function ArtistShipShipping() {
  const t = useT();
  const { shipId } = useLocalSearchParams<{ shipId: string }>();
  const { data: ship } = useManagedShip(shipId);
  const shipping = useShipCountry(shipId);
  const showToast = useToastStore((state) => state.show);
  const [drafts, setDrafts] = useState<Partial<Record<ArrivalCountry, Shipment>>>({});
  const [carrierFor, setCarrierFor] = useState<ArrivalCountry | null>(null);
  const [confirmFor, setConfirmFor] = useState<ArrivalCountry | null>(null);

  if (!ship) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="발송 처리" />
      </SafeAreaView>
    );
  }

  const shipmentOf = (code: ArrivalCountry): Shipment => {
    const saved = ship.countries.find((country) => country.code === code)?.shipment;
    return saved?.shipped ? saved : (drafts[code] ?? saved ?? EMPTY);
  };
  const setDraft = (code: ArrivalCountry, patch: Partial<Shipment>) =>
    setDrafts((prev) => ({ ...prev, [code]: { ...shipmentOf(code), ...patch } }));

  // 송장 입력 대상은 이번에 보낼 탑승자가 있는 나라만 (0명 나라는 건너뛰고, 보낸 나라는 읽기만)
  const pending = shipmentTargets(ship.countries);
  const next = pending.find((country) => isFilled(shipmentOf(country.code))) ?? pending[0];
  const confirmCountry = ship.countries.find((country) => country.code === confirmFor);

  // 물류센터 이름과 주소를 함께 클립보드에 복사한다
  const copyAddress = async (receiver: string, address: string) => {
    const outcome = await copyText(`${receiver}\n${address}`);
    if (outcome === "copied") showToast("주소를 복사했어요");
    else if (outcome === "failed") showToast("복사하지 못했어요");
  };

  const countriesLabel = ship.countries
    .map((country) => t(COUNTRY_LABEL[country.code]))
    .join(" · ");

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="발송 처리" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <ShipSummary
          image={ship.image}
          status={ship.status}
          title={ship.title}
          sub={t("{{price}} · {{n}}개 · {{countries}}", {
            price: `₩${ship.price.toLocaleString("ko-KR")}`,
            n: ship.paidQuantity,
            countries: countriesLabel,
          })}
        />
        {ship.countries.map((country) => {
          const shipment = shipmentOf(country.code);
          const state = shipmentStateOf(country);
          const inputErrors = shipment.shipped ? {} : shipmentInputErrors(shipment);
          const label = t(COUNTRY_LABEL[country.code]);
          return (
            <View key={country.code} className="mt-8">
              <View className="flex-row items-center justify-between">
                <Text className="font-bold text-[16px]">
                  {t("{{country}} 배 · {{people}}명 · {{n}}개", {
                    country: label,
                    people: country.shipPeople,
                    n: country.shipQuantity,
                  })}
                </Text>
                <Text
                  className={`text-[13px] ${state === "shipped" || (state === "target" && isFilled(shipment)) ? "font-medium text-navy" : "text-sub"}`}
                >
                  {state === "shipped"
                    ? "발송 완료"
                    : state === "skip"
                      ? "발송 대상 없음"
                      : isFilled(shipment)
                        ? "입력 완료"
                        : "입력 전"}
                </Text>
              </View>
              <Text className="mt-1 text-[12px] text-sub">
                {t("받는 곳 · {{receiver}}", { receiver: country.receiver })}
              </Text>
              {country.receiverAddress ? (
                <View className="mt-1.5 flex-row items-start gap-2 rounded-xl bg-tint px-3.5 py-2.5">
                  <Text className="flex-1 text-[13px] leading-[19px]" selectable>
                    {country.receiverAddress}
                  </Text>
                  <Pressable
                    onPress={() => copyAddress(country.receiver, country.receiverAddress ?? "")}
                    hitSlop={8}
                    className="flex-row items-center gap-1 pt-0.5"
                    accessibilityRole="button"
                    accessibilityLabel={t("{{country}} 물류센터 주소 복사", { country: label })}
                  >
                    <Copy size={14} color={colors.navy} />
                    <Text className="font-medium text-[12px] text-navy">복사</Text>
                  </Pressable>
                </View>
              ) : null}
              {state === "skip" ? (
                <Text className="mt-3 text-[13px] text-sub">
                  보낼 탑승자가 없어 송장을 넣지 않아도 돼요
                </Text>
              ) : state === "shipped" ? (
                shipment.tracking ? (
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
                ) : null
              ) : (
                <>
                  <View className="mt-3 flex-row gap-2">
                    <Pressable
                      onPress={() => setCarrierFor(country.code)}
                      className="h-12 w-[128px] flex-row items-center justify-between rounded-xl border border-line bg-card px-3"
                      accessibilityRole="button"
                      accessibilityLabel={t("{{country}} 택배사 고르기", { country: label })}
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
                      error={Boolean(inputErrors.tracking)}
                      className="flex-1"
                      accessibilityLabel={t("{{country}} 송장 번호", { country: label })}
                    />
                  </View>
                  <FormInput
                    value={shipment.link}
                    onChangeText={(link) => setDraft(country.code, { link })}
                    placeholder="배송 조회 링크 (선택 · https://)"
                    error={Boolean(inputErrors.link)}
                    className="mt-2"
                    accessibilityLabel={t("{{country}} 배송 조회 링크", { country: label })}
                  />
                  {[inputErrors.tracking, inputErrors.link].filter(Boolean).map((message) => (
                    <Text key={message} className="mt-1.5 text-[12px] text-terra">
                      {message}
                    </Text>
                  ))}
                </>
              )}
            </View>
          );
        })}
        <Text className="mt-6 text-[12px] text-sub">
          입력한 송장은 그 나라 배 탑승자의 뱃표에 배송 조회 링크로 보여요
        </Text>
        <Text className="mt-1 text-[12px] text-sub">
          송장 번호는 택배사에서 받은 번호를 그대로 넣어 주세요 (50자까지)
        </Text>
      </ScrollView>

      {next && (
        <View className="px-5 pb-3 pt-2">
          <Button
            label={t("{{country}} 배 발송 완료 처리", { country: t(COUNTRY_LABEL[next.code]) })}
            disabled={!isFilled(shipmentOf(next.code)) || !ship.canShip || shipping.isPending}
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
        title={
          confirmFor
            ? t("{{country}} 배를 발송 완료로 바꿀까요", { country: t(COUNTRY_LABEL[confirmFor]) })
            : ""
        }
        description={t(
          "탑승자 {{n}}명에게 발송 알림과 배송 조회 링크가 가요\n바꾼 뒤에는 되돌릴 수 없어요",
          { n: confirmCountry?.shipPeople ?? 0 },
        )}
        confirmLabel={shipping.isPending ? "처리 중…" : "발송 완료"}
        onCancel={() => setConfirmFor(null)}
        onConfirm={async () => {
          if (!confirmFor || shipping.isPending) return;
          const allDone = pending.every((country) => country.code === confirmFor);
          try {
            await shipping.ship(confirmFor, shipmentOf(confirmFor), ship.version);
            showToast(
              allDone
                ? "모든 나라 배를 보냈어요 · 발송 완료로 바뀌었어요"
                : t("{{country}} 배 탑승자에게 발송 알림을 보냈어요", {
                    country: t(COUNTRY_LABEL[confirmFor]),
                  }),
            );
          } catch (error) {
            showToast(shipmentErrorMessage(error));
          }
          setConfirmFor(null);
        }}
      />
    </SafeAreaView>
  );
}
