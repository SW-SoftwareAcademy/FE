import { router } from "expo-router";
import { Check, TriangleAlert } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { clearSession } from "@/features/auth/lib/session";
import { formatUsdc } from "@/features/wallet/lib/walletFormat";
import { getApiErrorMessage, isApiError } from "@/shared/api/apiError";
import { useCheckWithdrawal, useWithdrawMember } from "@/shared/api/generated/member/member";
import type {
  MemberWithdrawalCheckBlockers as Blockers,
  MemberWithdrawalRequestReason,
} from "@/shared/api/generated/model";
import { invalidateApi } from "@/shared/api/queryClient";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { tr, useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

const REASONS: { value: MemberWithdrawalRequestReason; label: string }[] = [
  { value: "NO_WANTED_GOODS", label: "원하는 굿즈가 없어요" },
  { value: "SLOW_SHIPPING", label: "배송이 오래 걸려요" },
  { value: "PAYMENT_DIFFICULT", label: "결제가 어려워요" },
  { value: "TOO_MANY_NOTIFICATIONS", label: "알림이 너무 많아요" },
  { value: "OTHER", label: "기타" },
];
const MEMO_MAX = 200;
// 진행 중 뱃표(MEMBER409_03) · 지갑 USDC 잔액(MEMBER409_04)
const WITHDRAW_BLOCKED_CODES = ["MEMBER409_03", "MEMBER409_04"];

const NOTICES = [
  "탈퇴한 계정은 다시 쓸 수 없어요",
  "같은 이메일로 7일 동안 다시 가입할 수 없어요",
  "활동 기록은 지워지지 않고 보관돼요",
  "결제·환불 기록은 법에 따라 5년 동안 보관돼요",
];

const BLOCKERS: { label: string; key: keyof Blockers; hint: string }[] = [
  { label: "결제 대기 뱃표", key: "pendingPaymentCount", hint: "" },
  { label: "탑승 중 뱃표", key: "boardingCount", hint: "취소하면 정리돼요" },
  { label: "제작 중 뱃표", key: "inProgressCount", hint: "받을 때까지 기다려 주세요" },
];

// 서버가 알려 준 남은 일을 화면 문구로
const toBlockerRows = (blockers: Blockers = {}) => {
  const rows = BLOCKERS.flatMap((blocker) => {
    const count = Number(blockers[blocker.key] ?? 0);
    if (count === 0) return [];
    return [
      {
        label: blocker.label,
        value: blocker.hint
          ? tr("{{n}}장 · {{hint}}", { n: count, hint: tr(blocker.hint) })
          : tr("{{n}}장", { n: count }),
      },
    ];
  });
  const walletBalance = Number(blockers.walletBalanceUsdc ?? 0);
  if (walletBalance > 0) {
    rows.push({
      label: "지갑 잔액",
      value: tr("{{amount}} · 출금 후 탈퇴", { amount: formatUsdc(walletBalance) }),
    });
  }

  return rows;
};

function Blocked({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <ScrollView
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32 }}
    >
      <View className="h-14 w-14 items-center justify-center rounded-full bg-[#FDF3EF]">
        <TriangleAlert size={26} color={colors.coral} fill={colors.coral} stroke="#FFFFFF" />
      </View>
      <Text className="mt-5 font-bold text-[22px]">지금은 탈퇴할 수 없어요</Text>
      <Text className="mt-2 text-[14px] leading-[21px] text-sub">
        진행 중인 뱃표가 모두 끝나야 탈퇴할 수 있어요. 결제한 굿즈를 받지 못할 수 있기 때문이에요.
      </Text>
      <View className="mt-6 gap-3 rounded-2xl border border-line bg-card px-4 py-4">
        <Text className="font-bold text-[15px]">남은 일</Text>
        {rows.map((row) => (
          <View key={row.label} className="flex-row items-center justify-between">
            <Text className="font-medium text-[13px]">{row.label}</Text>
            <Text className="text-[12px] text-sub">{row.value}</Text>
          </View>
        ))}
      </View>
      <Button label="내 뱃표 보기" className="mt-4" onPress={() => router.navigate("/ticket")} />
      <Button
        label="지갑으로 가기"
        variant="outline"
        className="mt-2.5"
        onPress={() => router.push("/wallet")}
      />
    </ScrollView>
  );
}

function WithdrawForm() {
  const t = useT();
  const [reason, setReason] = useState<MemberWithdrawalRequestReason>();
  const [memo, setMemo] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const withdraw = useWithdrawMember({
    mutation: {
      // 서버가 세션을 끝내므로 저장된 토큰·캐시를 비우고 로그아웃 상태로
      onSuccess: () => {
        clearSession();
        useToastStore.getState().show("탈퇴했어요 · 그동안 함께해 주셔서 고마워요");
        router.back();
      },
      // 그사이 뱃표가 생기거나 지갑에 잔액이 남으면 409 · 다시 확인해 남은 일 화면으로 바꾼다
      onError: (error) => {
        useToastStore.getState().show(getApiErrorMessage(error, "탈퇴하지 못했어요"));
        if (isApiError(error) && WITHDRAW_BLOCKED_CODES.includes(error.code)) {
          invalidateApi("/api/v1/members/me/withdrawal-check");
        }
      },
    },
  });

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32 }}
      >
        <Text className="font-bold text-[20px]">탈퇴하면 이렇게 돼요</Text>
        <View className="mt-4 gap-2.5 rounded-xl bg-card px-4 py-4">
          {NOTICES.map((notice) => (
            <Text key={notice} className="text-[13px]">
              · {notice}
            </Text>
          ))}
        </View>
        <Text className="mt-7 font-bold text-[16px]">떠나시는 이유를 알려 주세요 (선택)</Text>
        <View className="mt-3 flex-row flex-wrap gap-2">
          {REASONS.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={item.value === reason}
              onPress={() => setReason(item.value === reason ? undefined : item.value)}
            />
          ))}
        </View>
        <TextInput
          value={memo}
          onChangeText={(text) => setMemo(text.slice(0, MEMO_MAX))}
          multiline
          placeholder={t("더 하고 싶은 말이 있다면 적어 주세요")}
          placeholderTextColor="#A29A83"
          className="mt-5 min-h-[56px] rounded-xl border border-line bg-card px-4 py-3.5 text-[14px] text-ink"
          style={[NO_FONT_PADDING, { fontFamily: fonts.regular, textAlignVertical: "top" }]}
        />
        <Text className="mt-1.5 text-right text-[12px] text-sub">
          {memo.length}/{MEMO_MAX}
        </Text>
        <Pressable
          onPress={() => setAgreed((prev) => !prev)}
          className="mt-4 flex-row items-center gap-2 self-start"
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
        >
          <View
            className={`h-[22px] w-[22px] items-center justify-center rounded-[5px] ${
              agreed ? "bg-navy" : "border border-sub"
            }`}
          >
            {agreed && <Check size={15} color="#FFFFFF" strokeWidth={3} />}
          </View>
          <Text className="text-[15px]">안내를 모두 확인했어요</Text>
        </Pressable>
      </ScrollView>
      <View className="border-t border-line bg-paper px-5 pb-3 pt-3">
        <Pressable
          onPress={() => setConfirmVisible(true)}
          disabled={!agreed || withdraw.isPending}
          className={`h-[52px] items-center justify-center rounded-xl ${
            agreed ? "bg-terra" : "bg-[#E5E5E5]"
          }`}
        >
          <Text className={`font-bold text-[16px] ${agreed ? "text-white" : "text-sub"}`}>
            탈퇴하기
          </Text>
        </Pressable>
      </View>
      <ConfirmDialog
        visible={confirmVisible}
        title="탈퇴할까요?"
        description={"탈퇴한 계정은 다시 쓸 수 없고\n같은 이메일로 7일 동안 가입할 수 없어요"}
        cancelLabel="더 써볼게요"
        confirmLabel="탈퇴하기"
        destructive
        onCancel={() => setConfirmVisible(false)}
        onConfirm={() => {
          setConfirmVisible(false);
          withdraw.mutate({
            data: { reason, detail: memo.trim() || undefined, confirmed: true },
          });
        }}
      />
    </View>
  );
}

export default function Withdraw() {
  const { data, isPending, isError, error, refetch } = useCheckWithdrawal({
    query: { staleTime: 0 },
  });

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="회원 탈퇴" />
      {isPending ? (
        <ActivityIndicator className="pt-20" color={colors.sub} />
      ) : isError ? (
        <QueryErrorView error={error} onRetry={() => refetch()} />
      ) : data.withdrawable === false ? (
        <Blocked rows={toBlockerRows(data.blockers)} />
      ) : (
        <WithdrawForm />
      )}
    </SafeAreaView>
  );
}
