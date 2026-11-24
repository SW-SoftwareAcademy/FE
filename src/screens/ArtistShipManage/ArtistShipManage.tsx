import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { daysLeft } from "@/features/artistSurvey/lib/surveyResult";
import { remainingCooldownLabel, useRemindStore } from "@/features/artistHome/store/remindStore";
import SamplePhotoSheet from "@/features/shipManage/components/SamplePhotoSheet";
import {
  type PaidFilter,
  PaidFilterChips,
  PassengerRow,
  ProductionStep,
  ProgressBar,
  ShipSummary,
  StatBox,
  type StatItem,
} from "@/features/shipManage/components/ShipParts";
import useManagedShip from "@/features/shipManage/hooks/useManagedShip";
import { splitPaid, sumPassengers, todayLabel } from "@/features/shipManage/lib/shipState";
import type { ManagedShip } from "@/features/shipManage/types";
import SurveyTierBar from "@/features/survey/components/SurveyTierBar";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import DatePickerSheet, { fromDateKey, tomorrowKey } from "@/shared/components/ui/DatePickerSheet";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { shareMessage } from "@/shared/lib/share";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

type Dialog = "startProduction" | "markPaid" | "markFailed" | "confirmFailed" | null;
type DateTarget = "payment" | "recruit" | null;

const monthDay = (key: string) => {
  const date = fromDateKey(key);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
};

const unitPrice = (ship: ManagedShip, quantity: number) =>
  ship.tiers.length > 0 ? getCurrentPrice(ship.tiers, quantity) : ship.price;

function CountryRows({ ship }: { ship: ManagedShip }) {
  return (
    <>
      <View className="mt-7 flex-row items-center justify-between">
        <Text className="font-bold text-[16px]">나라별 배</Text>
        <Text className="text-[12px] text-sub">출항 기준 · 모든 나라 합계</Text>
      </View>
      {ship.countries.map((country) => {
        const total = sumPassengers(ship.passengers.filter((p) => p.country === country.code));
        return (
          <View key={country.code} className="py-3">
            <View className="flex-row items-center justify-between">
              <Text className="font-medium text-[15px]">{COUNTRY_LABEL[country.code]} 배</Text>
              <Text className="font-medium text-[15px]">
                {total.people}명 · {total.quantity}개
              </Text>
            </View>
            <Text className="mt-1 text-[12px] text-sub">{country.feeLabel}</Text>
          </View>
        );
      })}
    </>
  );
}

function Notice({ children }: { children: string }) {
  return (
    <View className="mt-4 rounded-xl border border-line px-4 py-3">
      <Text className="text-[13px] leading-[20px] text-sub">{children}</Text>
    </View>
  );
}

export default function ArtistShipManage() {
  const { shipId } = useLocalSearchParams<{ shipId: string }>();
  const managed = useManagedShip(shipId);
  const showToast = useToastStore((state) => state.show);
  const remindedAt = useRemindStore((state) => (shipId ? state.remindedAt[shipId] : undefined));
  const remind = useRemindStore((state) => state.remind);
  const [now, setNow] = useState(() => Date.now());
  const [filter, setFilter] = useState<PaidFilter>("all");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dateTarget, setDateTarget] = useState<DateTarget>(null);
  const [sampleOpen, setSampleOpen] = useState(false);

  if (!managed) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
        <BackHeader title="배 관리" />
        <View className="flex-1 items-center justify-center">
          <Text className="text-[15px] text-sub">공동제작을 찾을 수 없어요</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { ship, title, image, change, update } = managed;
  const total = sumPassengers(ship.passengers);
  const { paid, waiting } = splitPaid(ship.passengers);
  const price = unitPrice(ship, total.quantity);
  const amount = total.quantity * price;
  const percent = ship.targetAmount > 0 ? Math.round((amount / ship.targetAmount) * 100) : 0;
  const paidAmount = paid.quantity * ship.price;
  const maxLabel = ship.maxPerPerson > 0 ? `1인 최대 ${ship.maxPerPerson}개` : "1인 제한 없음";
  const isProduction = ["paid", "making", "made", "shipped"].includes(ship.status);
  const cooldown = remainingCooldownLabel(remindedAt, now);

  const summarySub = isProduction
    ? `₩${ship.price.toLocaleString("ko-KR")} · ${paid.quantity}개 출항`
    : `₩${price.toLocaleString("ko-KR")} · ${maxLabel}`;

  const left = daysLeft(ship.deadline);
  const recruitStats: StatItem[] = [
    { label: `모인 금액 · ${percent}%`, value: formatWon(amount) },
    { label: "탑승", value: `${total.people}명` },
    ship.status === "failed"
      ? { label: "상태", value: "모집 실패", accent: true }
      : { label: "마감까지", value: left <= 0 ? "오늘" : `D-${left}`, accent: true },
  ];

  const passengers = ship.passengers.filter((item) =>
    filter === "all" ? true : filter === "paid" ? item.paid : !item.paid,
  );

  const renderRecruiting = () => (
    <>
      <StatBox items={recruitStats} />
      {ship.tiers.length > 0 && (
        <View className="mt-4">
          <SurveyTierBar tiers={ship.tiers} quantity={total.quantity} />
        </View>
      )}
      {ship.status === "failed" && (
        <Notice>
          {change.failedConfirmed
            ? "모집 실패로 처리했어요 · 탑승자에게 알림을 보냈어요"
            : "목표 금액에 못 미쳐 모집이 마감됐어요\n모집 실패로 처리하거나 모집 기간을 늘릴 수 있어요"}
        </Notice>
      )}
      <CountryRows ship={ship} />
      {total.people > 0 ? (
        <Pressable
          onPress={() => router.push(`/artist/ship/${ship.id}/passengers`)}
          className="mt-4 h-12 flex-row items-center justify-between"
          accessibilityRole="button"
        >
          <Text className="font-medium text-[15px]">탑승자 {total.people}명 보기</Text>
          <ChevronRight size={20} color={colors.ink} />
        </Pressable>
      ) : (
        <Text className="mt-4 text-[14px] text-sub">아직 탑승자가 없어요</Text>
      )}
    </>
  );

  const renderPaying = () => (
    <>
      <StatBox
        items={[
          { label: "결제한 탑승자", value: `${paid.people}/${total.people}명` },
          {
            label: "결제 대기",
            value: `${waiting.people}명 · ${waiting.quantity}개`,
            accent: true,
          },
          { label: "결제 마감", value: ship.paymentDueLabel ?? "-", accent: true },
        ]}
      />
      <ProgressBar value={total.people > 0 ? paid.people / total.people : 0} />
      {ship.paymentExpired && (
        <Notice>
          {`결제 마감이 지났어요 · 결제 ${formatWon(paidAmount)} · 목표의 ${Math.round((paidAmount / ship.targetAmount) * 100)}%\n${
            paidAmount >= ship.targetAmount
              ? "결제 완료로 처리하거나 결제 기한을 늘릴 수 있어요"
              : "모집 실패로 처리하거나 결제 기한을 늘릴 수 있어요"
          }`}
        </Notice>
      )}
      <Text className="mt-7 font-bold text-[16px]">
        탑승자 {total.people}명 · {total.quantity}개
      </Text>
      <PaidFilterChips
        value={filter}
        counts={{ all: total.people, waiting: waiting.people, paid: paid.people }}
        onChange={setFilter}
      />
      <View className="mt-1">
        {passengers.map((passenger) => (
          <PassengerRow key={passenger.id} passenger={passenger} showPaid />
        ))}
      </View>
    </>
  );

  const renderProduction = () => {
    const status = ship.status;
    const started = status !== "paid";
    const sampled = status === "made" || status === "shipped";
    return (
      <>
        <StatBox
          items={[
            { label: "결제 완료", value: `${paid.quantity}개` },
            { label: "출항일", value: ship.launchDate ?? "-" },
            { label: "예상 발송", value: ship.expectedShipDate ?? "미정" },
          ]}
        />
        <Text className="mt-7 font-bold text-[16px]">제작 단계</Text>
        <View className="mt-1">
          <ProductionStep
            title="제작 시작"
            state={started ? "done" : "current"}
            description={
              started
                ? `${ship.productionStartedAt ?? todayLabel()} 소식 올림`
                : "누르면 탑승자에게 제작 시작을 알려요"
            }
            onPress={started ? undefined : () => setDialog("startProduction")}
          />
          <ProductionStep
            title="샘플 완료"
            state={sampled ? "done" : started ? "current" : "locked"}
            description={
              sampled
                ? `${change.sampleDoneAt ?? "샘플"} 사진 올림`
                : started
                  ? "샘플 사진을 올리면 탑승자에게 알려요"
                  : "제작 시작 후 열려요"
            }
            onPress={status === "making" ? () => setSampleOpen(true) : undefined}
          />
          <ProductionStep
            title="발송"
            state={status === "shipped" ? "done" : status === "made" ? "current" : "locked"}
            description={
              status === "shipped"
                ? "모든 나라 배를 보냈어요"
                : status === "made"
                  ? "나라별 송장을 입력해요"
                  : "샘플 완료 후 열려요"
            }
            onPress={sampled ? () => router.push(`/artist/ship/${ship.id}/shipping`) : undefined}
          />
        </View>
      </>
    );
  };

  const renderBottom = () => {
    if (ship.status === "recruiting") {
      return (
        <View className="flex-row gap-2.5 px-5 pb-3 pt-2">
          <Button
            label="공유하기"
            variant="outline"
            className="w-[120px]"
            onPress={() => shareMessage(`JOGAKBO 공동제작 · ${title} 같이 타요`)}
          />
          <Button
            label="소식 올리기"
            className="flex-1"
            onPress={() =>
              router.push({ pathname: "/artist/post/new", params: { shipId: ship.id } })
            }
          />
        </View>
      );
    }
    if (ship.status === "paying") {
      if (ship.paymentExpired) {
        const reached = paidAmount >= ship.targetAmount;
        return (
          <View className="flex-row gap-2.5 px-5 pb-3 pt-2">
            <Button
              label="결제 기한 늘리기"
              variant="outline"
              className="flex-1"
              onPress={() => setDateTarget("payment")}
            />
            <Button
              label={reached ? "결제 완료로 처리" : "모집 실패로 처리"}
              className="flex-1"
              onPress={() => setDialog(reached ? "markPaid" : "markFailed")}
            />
          </View>
        );
      }
      return (
        <View className="px-5 pb-3 pt-2">
          {cooldown ? (
            <View className="h-[52px] items-center justify-center rounded-xl bg-[#E8E1D3]">
              <Text className="font-bold text-[15px] text-sub">
                {cooldown} 뒤 다시 보낼 수 있어요
              </Text>
            </View>
          ) : (
            <Button
              label={`결제 대기 ${waiting.people}명에게 다시 알리기`}
              disabled={waiting.people === 0}
              onPress={() => {
                remind(ship.id);
                setNow(Date.now());
                showToast(`${waiting.people}명에게 결제 알림을 보냈어요`);
              }}
            />
          )}
        </View>
      );
    }
    if (ship.status === "failed") {
      if (change.failedConfirmed) return null;
      return (
        <View className="flex-row gap-2.5 px-5 pb-3 pt-2">
          <Button
            label="모집 기간 늘리기"
            variant="outline"
            className="flex-1"
            onPress={() => setDateTarget("recruit")}
          />
          <Button
            label="모집 실패로 처리"
            className="flex-1"
            onPress={() => setDialog("confirmFailed")}
          />
        </View>
      );
    }
    if (ship.status === "shipped") return null;
    return (
      <View className="px-5 pb-3 pt-2">
        <Button
          label="소식 올리기"
          onPress={() => router.push({ pathname: "/artist/post/new", params: { shipId: ship.id } })}
        />
      </View>
    );
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="배 관리" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <ShipSummary image={image} status={ship.status} title={title} sub={summarySub} />
        {ship.status === "paying"
          ? renderPaying()
          : isProduction
            ? renderProduction()
            : renderRecruiting()}
      </ScrollView>
      {renderBottom()}

      <ConfirmDialog
        visible={dialog === "startProduction"}
        title="제작을 시작할까요?"
        description={`탑승자 ${total.people}명에게 제작 시작 소식이 가요`}
        confirmLabel="제작 시작"
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          update({ status: "making", productionStartedAt: todayLabel() });
          setDialog(null);
          showToast(`탑승자 ${total.people}명에게 제작 시작을 알렸어요`);
        }}
      />
      <ConfirmDialog
        visible={dialog === "markPaid"}
        title="결제 완료로 처리할까요?"
        description={`결제하지 않은 ${waiting.people}명은 탑승에서 빠지고\n결제한 ${paid.people}명에게 출항 알림이 가요`}
        confirmLabel="결제 완료"
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          update({ status: "paid", paymentExpired: false, launchDate: todayLabel() });
          setDialog(null);
          showToast("결제 완료로 처리했어요");
        }}
      />
      <ConfirmDialog
        visible={dialog === "markFailed" || dialog === "confirmFailed"}
        title="모집 실패로 처리할까요?"
        description={`탑승자 ${total.people}명에게 모집 실패 알림이 가요\n${
          dialog === "markFailed" ? "결제된 금액은 모두 돌려드려요" : "결제된 금액은 없어요"
        }`}
        confirmLabel="실패 처리"
        destructive
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          update({ status: "failed", failedConfirmed: true });
          setDialog(null);
          showToast("모집 실패로 처리했어요");
        }}
      />
      <DatePickerSheet
        key={`date-${dateTarget ?? "closed"}`}
        visible={dateTarget !== null}
        title={dateTarget === "payment" ? "새 결제 마감일" : "새 모집 마감일"}
        minDate={tomorrowKey()}
        onClose={() => setDateTarget(null)}
        onSelect={(date) => {
          if (dateTarget === "payment") {
            update({ paymentExpired: false, paymentDueLabel: `${monthDay(date)}까지` });
            showToast(`결제 기한을 ${monthDay(date)}까지 늘렸어요`);
          } else {
            update({ status: "recruiting", deadline: date });
            showToast(`모집 기간을 ${monthDay(date)}까지 늘렸어요`);
          }
          setDateTarget(null);
        }}
      />
      <SamplePhotoSheet
        key={`sample-${sampleOpen ? "open" : "closed"}`}
        visible={sampleOpen}
        passengerCount={total.people}
        onClose={() => setSampleOpen(false)}
        onConfirm={(photos) => {
          update({ status: "made", sampleDoneAt: todayLabel(), samplePhotos: photos });
          setSampleOpen(false);
          showToast(`탑승자 ${total.people}명에게 샘플 완료를 알렸어요`);
        }}
      />
    </SafeAreaView>
  );
}
