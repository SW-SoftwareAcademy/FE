import { router, useLocalSearchParams } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useArtistHomeQuery from "@/features/artistHome/hooks/useArtistHomeQuery";
import usePaymentReminder from "@/features/artistHome/hooks/usePaymentReminder";
import {
  canSendReminder,
  cooldownUntilFromError,
  reminderNextAt,
  reminderResultMessage,
} from "@/features/artistHome/lib/reminderResult";
import { hoursUntil, remainingLabel } from "@/features/artistMode/lib/serverMap";
import { daysLeft } from "@/features/artistSurvey/lib/surveyResult";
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
import useManagedShip, {
  useChangeShipDate,
  useChangeShipStatus,
  useCompleteSample,
  useShipPassengers,
} from "@/features/shipManage/hooks/useManagedShip";
import {
  DEADLINE_PAST_SHIPPING_MESSAGE,
  extendPastShipping,
  shipActionErrorMessage,
} from "@/features/shipManage/lib/shipActionError";
import type { ManagedShip, ShipAction } from "@/features/shipManage/types";
import { minShippingDateKey, shippingDateError } from "@/features/shipRegister/lib/shippingDate";
import SurveyTierBar from "@/features/survey/components/SurveyTierBar";
import { getCurrentPrice } from "@/features/survey/lib/tier";
import { getApiErrorMessage, toApiError } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import CountryApprox from "@/shared/components/ui/CountryApprox";
import DatePickerSheet, {
  formatDateKey,
  fromDateKey,
  tomorrowKey,
} from "@/shared/components/ui/DatePickerSheet";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { shareMessage } from "@/shared/lib/share";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { tr, useT } from "@/shared/i18n";

type Dialog =
  | "completePayment"
  | "startProduction"
  | "completeProduction"
  | "markFailed"
  | "confirmFailed"
  | null;
type DateTarget = "payment" | "recruit" | "shipping" | null;

const monthDay = (key: string) => {
  const date = fromDateKey(key);
  return tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() });
};

const unitPrice = (ship: ManagedShip, quantity: number) =>
  ship.tiers.length > 0 ? getCurrentPrice(ship.tiers, quantity) : ship.price;

function CountryRows({ ship }: { ship: ManagedShip }) {
  const t = useT();
  return (
    <>
      <View className="mt-7 flex-row items-center justify-between">
        <Text className="font-bold text-[16px]">나라별 배</Text>
        <Text className="text-[12px] text-sub">출항 기준 · 모든 나라 합계</Text>
      </View>
      {ship.countries.map((country) => (
        <View key={country.code} className="py-3">
          <View className="flex-row items-center justify-between">
            <Text className="font-medium text-[15px]">
              {t("{{country}} 배", { country: t(COUNTRY_LABEL[country.code]) })}
            </Text>
            <Text className="font-medium text-[15px]">
              {t("{{people}}명 · {{n}}개", { people: country.people, n: country.quantity })}
            </Text>
          </View>
          {country.feeLabel ? (
            <Text className="mt-1 text-[12px] text-sub">{country.feeLabel}</Text>
          ) : null}
        </View>
      ))}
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

// 예상 발송일 · 없으면 안전결제를 열 수 없어 눈에 띄게 알린다
function ShipDateBox({ ship, onEdit }: { ship: ManagedShip; onEdit?: () => void }) {
  const missing = !ship.expectedShipKey;
  const highlight = missing && Boolean(onEdit);
  return (
    <View
      className={`mt-4 rounded-xl px-4 py-3 ${highlight ? "bg-[#FDF3EF]" : "border border-line"}`}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-[13px] text-sub">예상 발송일</Text>
        <Text className="font-bold text-[15px]">
          {ship.expectedShipKey ? formatDateKey(ship.expectedShipKey) : "미정"}
        </Text>
      </View>
      {highlight && (
        <Text className="mt-1.5 font-bold text-[13px] text-terra">
          안전결제(USDC)를 받으려면 예상 발송일을 정해 주세요
        </Text>
      )}
      {onEdit && (
        <Pressable
          onPress={onEdit}
          className="mt-2 self-start"
          hitSlop={6}
          accessibilityRole="button"
        >
          <Text className="font-medium text-[14px] text-navy">
            {missing ? "예상 발송일 정하기 ›" : "예상 발송일 바꾸기 ›"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function PayingPassengers({ ship }: { ship: ManagedShip }) {
  const t = useT();
  const [filter, setFilter] = useState<PaidFilter>("all");
  const { passengers, isPending, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useShipPassengers(ship.id, filter);

  return (
    <>
      <Text className="mt-7 font-bold text-[16px]">
        {t("탑승자 {{people}}명 · {{n}}개", { people: ship.totalPeople, n: ship.totalQuantity })}
      </Text>
      <PaidFilterChips
        value={filter}
        counts={{ all: ship.totalPeople, waiting: ship.pendingPeople, paid: ship.paidPeople }}
        onChange={setFilter}
      />
      <View className="mt-1">
        {isPending ? (
          <Skeleton height={68} style={{ marginTop: 8 }} />
        ) : (
          passengers.map((passenger) => (
            <PassengerRow key={passenger.id} passenger={passenger} showPaid />
          ))
        )}
        {hasNextPage && (
          <Pressable
            onPress={() => !isFetchingNextPage && fetchNextPage()}
            className="h-11 items-center justify-center"
            accessibilityRole="button"
          >
            <Text className="font-medium text-[14px] text-navy">
              {isFetchingNextPage ? "불러오는 중…" : "더 보기"}
            </Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

export default function ArtistShipManage() {
  const t = useT();
  const { shipId } = useLocalSearchParams<{ shipId: string }>();
  const { data: ship, isPending, isError, error, refetch } = useManagedShip(shipId);
  const showToast = useToastStore((state) => state.show);
  const reminder = usePaymentReminder();
  const statusChange = useChangeShipStatus(shipId);
  const shipDate = useChangeShipDate(shipId);
  const sample = useCompleteSample(shipId);
  // 결제 대기 수량·결제 기한은 작가 홈 할 일 응답에서 함께 본다 (다시 알리기 가능 여부는 관리 상세 canRemind 우선)
  const { data: home } = useArtistHomeQuery();
  const remindTodo = home?.payingShip?.id === shipId ? home.payingShip : undefined;
  const sending = useRef(false);
  const [localNextAt, setLocalNextAt] = useState<string>();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dateTarget, setDateTarget] = useState<DateTarget>(null);
  const [sampleOpen, setSampleOpen] = useState(false);
  // 고른 예상 발송일 (확인 단계를 거친 뒤에 바꾼다)
  const [pendingShipDate, setPendingShipDate] = useState<string | null>(null);

  if (isPending) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="배 관리" />
        <View className="px-5 pt-3">
          <Skeleton height={56} radius={10} />
          <Skeleton height={84} radius={16} style={{ marginTop: 20 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !ship) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="배 관리" />
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-center text-[15px] text-sub">
            {getApiErrorMessage(error, "공동제작을 찾을 수 없어요")}
          </Text>
          <Pressable onPress={() => refetch()} className="mt-4" hitSlop={8}>
            <Text className="font-medium text-[14px] text-navy">다시 시도 ›</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const can = (action: ShipAction) => ship.allowedActions.includes(action);
  const price = unitPrice(ship, ship.totalQuantity);
  const amount = ship.fundedAmount || ship.totalQuantity * price;
  const percent = ship.targetAmount > 0 ? Math.round((amount / ship.targetAmount) * 100) : 0;
  const paidAmount = ship.paidQuantity * ship.price;
  const waitingQuantity =
    remindTodo?.pendingQuantity ?? Math.max(0, ship.totalQuantity - ship.paidQuantity);
  const maxLabel =
    ship.maxPerPerson > 0 ? t("1인 최대 {{n}}개", { n: ship.maxPerPerson }) : t("1인 제한 없음");
  const isProduction = ["paid", "making", "made", "shipped"].includes(ship.status);
  const nextReminder = localNextAt ?? reminderNextAt(reminder.data) ?? ship.nextReminderAvailableAt;
  const cooldown = hoursUntil(nextReminder) > 0 ? remainingLabel(nextReminder) : null;
  const remindable =
    !ship.paymentExpired &&
    canSendReminder({
      pendingPeople: ship.pendingPeople,
      canRemind: ship.canRemind ?? remindTodo?.canRemind,
      paymentDeadline: remindTodo?.paymentDeadline,
      nextReminderAvailableAt: nextReminder,
    });
  const busy = statusChange.isPending || shipDate.isPending;

  const summarySub = isProduction
    ? t("{{price}} · {{n}}개 출항", {
        price: `₩${ship.price.toLocaleString("ko-KR")}`,
        n: ship.paidQuantity,
      })
    : `₩${price.toLocaleString("ko-KR")} · ${maxLabel}`;

  // 이 배가 가는 나라 팬에게 보이는 통화로 참고 금액
  const shipCountries = ship.countries.map((country) => country.code);

  const left = ship.deadline ? daysLeft(ship.deadline) : 0;
  const recruitStats: StatItem[] = [
    { label: t("모인 금액 · {{n}}%", { n: percent }), value: formatWon(amount) },
    { label: "탑승", value: t("{{n}}명", { n: ship.totalPeople }) },
    ship.status === "failed"
      ? { label: "상태", value: "모집 실패", accent: true }
      : { label: "마감까지", value: left <= 0 ? "오늘" : `D-${left}`, accent: true },
  ];

  const runAction = async (action: ShipAction, done: string, deadlineKey?: string) => {
    if (busy) return false;
    try {
      await statusChange.change(action, ship.version, deadlineKey);
      showToast(done);
      return true;
    } catch (changeError) {
      // 그사이 상태가 바뀌었으면(409 버전 충돌) 최신 상태를 다시 읽는다
      if (toApiError(changeError).status === 409) {
        void refetch();
        showToast("그사이 상태가 바뀌었어요 · 최신 내용을 확인하고 다시 눌러 주세요");
        return false;
      }
      showToast(shipActionErrorMessage(changeError, "처리하지 못했어요 · 다시 시도해 주세요"));
      return false;
    }
  };

  const openShipDate =
    ship.canEditShipDate && !ship.failedConfirmed ? () => setDateTarget("shipping") : undefined;

  // 예상 발송일: 오늘 · 결제 마감 날짜보다 뒤. 고르면 확인 단계를 먼저 띄운다
  const pickShipDate = (date: string) => {
    const invalid = shippingDateError(date, ship.paymentDueKey);
    if (invalid) {
      showToast(invalid);
      return;
    }
    setPendingShipDate(date);
  };

  // 409 버전 충돌은 최신 상태를 다시 읽는다 (탑승자 알림은 이 API 가 보내지 않아 말하지 않는다)
  const changeShipDate = async (date: string) => {
    if (busy) return;
    try {
      await shipDate.change(date, ship.version);
      showToast(t("예상 발송일을 {{date}}로 정했어요", { date: monthDay(date) }));
    } catch (changeError) {
      if (toApiError(changeError).status === 409) {
        void refetch();
        showToast("그사이 상태가 바뀌었어요 · 최신 내용을 확인하고 다시 눌러 주세요");
        return;
      }
      showToast(getApiErrorMessage(changeError, "예상 발송일을 바꾸지 못했어요"));
    }
  };

  const onRemind = async () => {
    if (!remindable || reminder.isPending || sending.current) return;
    sending.current = true;
    try {
      const result = await reminder.mutateAsync(ship.id);
      setLocalNextAt(reminderNextAt(result));
      showToast(reminderResultMessage(result));
    } catch (remindError) {
      // 12시간 제한(429)이면 남은 시간 동안 버튼을 막는다
      const until = cooldownUntilFromError(remindError);
      if (until) setLocalNextAt(until);
      showToast(getApiErrorMessage(remindError, "알림을 보내지 못했어요"));
    } finally {
      sending.current = false;
    }
  };

  const renderRecruiting = () => (
    <>
      <StatBox items={recruitStats} />
      <CountryApprox won={amount} countries={shipCountries} label="모인 금액" className="mt-2" />
      {ship.tiers.length > 0 && (
        <View className="mt-4">
          <SurveyTierBar tiers={ship.tiers} quantity={ship.totalQuantity} />
        </View>
      )}
      {ship.status === "failed" && (
        <Notice>
          {ship.failedConfirmed
            ? "모집 실패로 처리했어요 · 탑승자에게 알림을 보냈어요"
            : "목표 금액에 못 미쳐 모집이 마감됐어요\n모집 실패로 처리하거나 모집 기간을 늘릴 수 있어요"}
        </Notice>
      )}
      {!ship.failedConfirmed && <ShipDateBox ship={ship} onEdit={openShipDate} />}
      <CountryRows ship={ship} />
      {ship.totalPeople > 0 ? (
        <Pressable
          onPress={() => router.push(`/artist/ship/${ship.id}/passengers`)}
          className="mt-4 h-12 flex-row items-center justify-between"
          accessibilityRole="button"
        >
          <Text className="font-medium text-[15px]">
            {t("탑승자 {{n}}명 보기", { n: ship.totalPeople })}
          </Text>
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
          {
            label: "결제한 탑승자",
            value: t("{{paid}}/{{total}}명", { paid: ship.paidPeople, total: ship.totalPeople }),
          },
          {
            label: "결제 대기",
            value: t("{{people}}명 · {{n}}개", { people: ship.pendingPeople, n: waitingQuantity }),
            accent: true,
          },
          { label: "결제 마감", value: ship.paymentDueLabel ?? "-", accent: true },
        ]}
      />
      <ProgressBar value={ship.totalPeople > 0 ? ship.paidPeople / ship.totalPeople : 0} />
      {ship.paymentExpired && (
        <Notice>
          {t(
            can("COMPLETE_PAYMENT")
              ? "결제 마감이 지났어요 · 결제 {{amount}} · 목표의 {{percent}}%\n목표에 못 미쳐도 결제 완료로 처리해 제작할 수 있어요"
              : "결제 마감이 지났어요 · 결제 {{amount}} · 목표의 {{percent}}%\n모집 실패로 처리하거나 결제 기한을 늘릴 수 있어요",
            {
              amount: formatWon(paidAmount),
              percent:
                ship.targetAmount > 0 ? Math.round((paidAmount / ship.targetAmount) * 100) : 0,
            },
          )}
        </Notice>
      )}
      <ShipDateBox ship={ship} onEdit={openShipDate} />
      <PayingPassengers ship={ship} />
    </>
  );

  const renderProduction = () => {
    const { status } = ship;
    const started = status !== "paid";
    const sampled = Boolean(ship.sampleDoneAt) || status === "made" || status === "shipped";
    const shippable = sampled && (ship.canShip || can("COMPLETE_PRODUCTION"));
    return (
      <>
        <StatBox
          items={[
            { label: "결제 완료", value: t("{{n}}개", { n: ship.paidQuantity }) },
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
                ? ship.productionStartedAt
                  ? t("{{date}} 소식 올림", { date: ship.productionStartedAt })
                  : t("소식 올림")
                : "누르면 탑승자에게 제작 시작을 알려요"
            }
            onPress={
              !started && can("START_PRODUCTION") ? () => setDialog("startProduction") : undefined
            }
          />
          <ProductionStep
            title="샘플 완료"
            state={sampled ? "done" : started ? "current" : "locked"}
            description={
              sampled
                ? t("{{date}} 사진 올림", { date: ship.sampleDoneAt ?? t("샘플") })
                : started
                  ? "샘플 사진을 올리면 탑승자에게 알려요"
                  : "제작 시작 후 열려요"
            }
            onPress={started && !sampled ? () => setSampleOpen(true) : undefined}
          />
          <ProductionStep
            title="발송"
            state={status === "shipped" ? "done" : shippable ? "current" : "locked"}
            description={
              status === "shipped"
                ? "모든 나라 배를 보냈어요"
                : shippable
                  ? "나라별 송장을 입력해요"
                  : "샘플 완료 후 열려요"
            }
            onPress={
              can("COMPLETE_PRODUCTION")
                ? () => setDialog("completeProduction")
                : shippable || status === "shipped"
                  ? () => router.push(`/artist/ship/${ship.id}/shipping`)
                  : undefined
            }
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
            onPress={() =>
              shareMessage(t("JOGAKBO 공동제작 · {{title}} 같이 타요", { title: ship.title }))
            }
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
        const completable = can("COMPLETE_PAYMENT");
        if (!can("EXTEND_PAYMENT") && !can("CONFIRM_FAILURE") && !completable) return null;
        return (
          <View className="gap-2.5 px-5 pb-3 pt-2">
            {(can("EXTEND_PAYMENT") || can("CONFIRM_FAILURE")) && (
              <View className="flex-row gap-2.5">
                {can("EXTEND_PAYMENT") && (
                  <Button
                    label="결제 기한 늘리기"
                    variant="outline"
                    className="flex-1"
                    onPress={() => setDateTarget("payment")}
                  />
                )}
                {can("CONFIRM_FAILURE") && (
                  <Button
                    label="모집 실패로 처리"
                    variant={completable ? "outline" : "filled"}
                    className="flex-1"
                    onPress={() => setDialog("markFailed")}
                  />
                )}
              </View>
            )}
            {/* 마감 뒤 목표 미달이어도 결제한 분만으로 진행 */}
            {completable && (
              <Button label="결제 완료로 처리" onPress={() => setDialog("completePayment")} />
            )}
          </View>
        );
      }
      return (
        <View className="px-5 pb-3 pt-2">
          {cooldown ? (
            <View className="h-[52px] items-center justify-center rounded-xl bg-[#E8E1D3]">
              <Text className="font-bold text-[15px] text-sub">
                {t("{{left}} 뒤 다시 보낼 수 있어요", { left: cooldown })}
              </Text>
            </View>
          ) : (
            <Button
              label={t("결제 대기 {{n}}명에게 다시 알리기", { n: ship.pendingPeople })}
              disabled={!remindable || reminder.isPending}
              onPress={onRemind}
            />
          )}
        </View>
      );
    }
    if (ship.status === "failed") {
      if (ship.failedConfirmed) return null;
      return (
        <View className="flex-row gap-2.5 px-5 pb-3 pt-2">
          {can("EXTEND_RECRUITMENT") && (
            <Button
              label="모집 기간 늘리기"
              variant="outline"
              className="flex-1"
              onPress={() => setDateTarget("recruit")}
            />
          )}
          {can("CONFIRM_FAILURE") && (
            <Button
              label="모집 실패로 처리"
              className="flex-1"
              onPress={() => setDialog("confirmFailed")}
            />
          )}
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
        <ShipSummary image={ship.image} status={ship.status} title={ship.title} sub={summarySub}>
          <CountryApprox won={isProduction ? ship.price : price} countries={shipCountries} />
        </ShipSummary>
        {ship.status === "paying"
          ? renderPaying()
          : isProduction
            ? renderProduction()
            : renderRecruiting()}
      </ScrollView>
      {renderBottom()}

      <ConfirmDialog
        visible={dialog === "completePayment"}
        title="결제 완료로 처리할까요?"
        description={`${t("결제한 {{people}}명 · {{n}}개로 제작해요", {
          people: ship.paidPeople,
          n: ship.paidQuantity,
        })}\n${t("결제하지 않은 자리는 만료되고 대기 중인 분은 종료돼요")}\n${t(
          "결제한 분은 그대로이고 자동 환불은 없어요 · 이후 제작을 시작할 수 있어요",
        )}`}
        confirmLabel={busy ? "처리 중…" : "결제 완료"}
        onCancel={() => setDialog(null)}
        onConfirm={async () => {
          await runAction(
            "COMPLETE_PAYMENT",
            "결제 완료로 처리했어요 · 이제 제작을 시작할 수 있어요",
          );
          setDialog(null);
        }}
      />
      <ConfirmDialog
        visible={dialog === "startProduction"}
        title="제작을 시작할까요?"
        description={t("탑승자 {{n}}명에게 제작 시작 소식이 가요", { n: ship.paidPeople })}
        confirmLabel={busy ? "처리 중…" : "제작 시작"}
        onCancel={() => setDialog(null)}
        onConfirm={async () => {
          await runAction(
            "START_PRODUCTION",
            t("탑승자 {{n}}명에게 제작 시작을 알렸어요", { n: ship.paidPeople }),
          );
          setDialog(null);
        }}
      />
      <ConfirmDialog
        visible={dialog === "completeProduction"}
        title="제작을 마쳤나요?"
        description="제작 완료로 바꾸면 나라별 발송을 처리할 수 있어요"
        confirmLabel={busy ? "처리 중…" : "제작 완료"}
        onCancel={() => setDialog(null)}
        onConfirm={async () => {
          const done = await runAction("COMPLETE_PRODUCTION", "제작 완료로 바꿨어요");
          setDialog(null);
          if (done) router.push(`/artist/ship/${ship.id}/shipping`);
        }}
      />
      <ConfirmDialog
        visible={dialog === "markFailed" || dialog === "confirmFailed"}
        title="모집 실패로 처리할까요?"
        description={`${t("탑승자 {{n}}명에게 모집 실패 알림이 가요", { n: ship.totalPeople })}\n${t(
          dialog === "markFailed" ? "결제된 금액은 모두 돌려드려요" : "결제된 금액은 없어요",
        )}`}
        confirmLabel={busy ? "처리 중…" : "실패 처리"}
        destructive
        onCancel={() => setDialog(null)}
        onConfirm={async () => {
          await runAction("CONFIRM_FAILURE", "모집 실패로 처리했어요");
          setDialog(null);
        }}
      />
      <ConfirmDialog
        visible={pendingShipDate !== null}
        title={ship.expectedShipKey ? "예상 발송일을 바꿀까요?" : "예상 발송일을 정할까요?"}
        description={
          pendingShipDate
            ? `${
                ship.expectedShipKey
                  ? `${monthDay(ship.expectedShipKey)} → ${monthDay(pendingShipDate)}`
                  : monthDay(pendingShipDate)
              }\n${t("공동제작 상세의 예상 발송일이 이 날짜로 바뀌어요")}`
            : undefined
        }
        confirmLabel={busy ? "처리 중…" : ship.expectedShipKey ? "바꾸기" : "정하기"}
        onCancel={() => setPendingShipDate(null)}
        onConfirm={async () => {
          if (!pendingShipDate) return;
          await changeShipDate(pendingShipDate);
          setPendingShipDate(null);
        }}
      />
      <DatePickerSheet
        key={`date-${dateTarget ?? "closed"}`}
        visible={dateTarget !== null}
        title={
          dateTarget === "shipping"
            ? "예상 발송일"
            : dateTarget === "payment"
              ? "새 결제 마감일"
              : "새 모집 마감일"
        }
        value={dateTarget === "shipping" ? ship.expectedShipKey : undefined}
        minDate={dateTarget === "shipping" ? minShippingDateKey(ship.paymentDueKey) : tomorrowKey()}
        onClose={() => setDateTarget(null)}
        onSelect={async (date) => {
          const target = dateTarget;
          setDateTarget(null);
          if (target === "shipping") {
            pickShipDate(date);
          } else if (target === "payment") {
            // 결제 마감이 예상 발송일에 닿으면 서버도 막는다(PROJECT409_52)
            if (extendPastShipping(date, ship.expectedShipKey)) {
              showToast(t(DEADLINE_PAST_SHIPPING_MESSAGE));
              return;
            }
            await runAction(
              "EXTEND_PAYMENT",
              t("결제 기한을 {{date}}까지 늘렸어요", { date: monthDay(date) }),
              date,
            );
          } else {
            await runAction(
              "EXTEND_RECRUITMENT",
              t("모집 기간을 {{date}}까지 늘렸어요", { date: monthDay(date) }),
              date,
            );
          }
        }}
      />
      <SamplePhotoSheet
        key={`sample-${sampleOpen ? "open" : "closed"}`}
        visible={sampleOpen}
        passengerCount={ship.paidPeople}
        submitting={sample.isPending}
        onClose={() => setSampleOpen(false)}
        onConfirm={async (photos) => {
          if (sample.isPending) return;
          try {
            await sample.mutateAsync(photos);
            setSampleOpen(false);
            showToast(t("탑승자 {{n}}명에게 샘플 완료를 알렸어요", { n: ship.paidPeople }));
          } catch (sampleError) {
            showToast(getApiErrorMessage(sampleError, "샘플 사진을 올리지 못했어요"));
          }
        }}
      />
    </SafeAreaView>
  );
}
