import { router, useLocalSearchParams } from "expo-router";
import { Check, TriangleAlert } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePaymentMethodStore } from "@/features/coproduction/store/paymentMethodStore";
import useMyTickets from "@/features/ticket/hooks/useMyTickets";
import type { TicketStatus } from "@/features/ticket/types";
import { formatUsdc } from "@/features/wallet/lib/walletFormat";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import Text from "@/shared/components/ui/Text";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors, fonts } from "@/shared/theme/colors";

const REASONS = [
  "원하는 굿즈가 없어요",
  "배송이 오래 걸려요",
  "결제가 어려워요",
  "알림이 너무 많아요",
  "기타",
];
const MEMO_MAX = 200;

const NOTICES = [
  "팔로잉 작가, 굿즈 제안 내역이 사라져요",
  "같은 이메일로 7일 동안 다시 가입할 수 없어요",
  "결제·환불 기록은 법에 따라 5년 동안 보관돼요",
];

const BLOCKERS: { label: string; statuses: TicketStatus[]; hint: string }[] = [
  { label: "결제 대기 뱃표", statuses: ["paymentDue"], hint: "" },
  { label: "탑승 중 뱃표", statuses: ["boarding", "waiting"], hint: "취소하면 정리돼요" },
  {
    label: "제작 중 뱃표",
    statuses: ["awaitingLaunch", "producing", "shipped"],
    hint: "받을 때까지 기다려 주세요",
  },
];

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
  const [reason, setReason] = useState<string>();
  const [memo, setMemo] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const setLoggedIn = useSessionStore((state) => state.setLoggedIn);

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
              key={item}
              label={item}
              selected={item === reason}
              onPress={() => setReason(item === reason ? undefined : item)}
            />
          ))}
        </View>
        <TextInput
          value={memo}
          onChangeText={(text) => setMemo(text.slice(0, MEMO_MAX))}
          multiline
          placeholder="더 하고 싶은 말이 있다면 적어 주세요"
          placeholderTextColor="#A29A83"
          className="mt-5 min-h-[56px] rounded-xl border border-line bg-card px-4 py-3.5 text-[14px] text-ink"
          style={{ fontFamily: fonts.regular, textAlignVertical: "top" }}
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
          disabled={!agreed}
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
        description={"프로필·팔로우·뱃표 기록이 지워지고\n되돌릴 수 없어요"}
        cancelLabel="더 써볼게요"
        confirmLabel="탈퇴하기"
        destructive
        onCancel={() => setConfirmVisible(false)}
        onConfirm={() => {
          setConfirmVisible(false);
          setLoggedIn(false);
          useToastStore.getState().show("탈퇴했어요 · 그동안 함께해 주셔서 고마워요");
          router.back();
        }}
      />
    </View>
  );
}

export default function Withdraw() {
  const { mock } = useLocalSearchParams<{ mock?: string }>();
  const { tickets } = useMyTickets();
  const walletBalance = usePaymentMethodStore(
    (state) => state.methods.find((method) => method.kind === "usdc")?.balance ?? 0,
  );
  const rows = BLOCKERS.flatMap((blocker) => {
    const count = tickets.filter((ticket) => blocker.statuses.includes(ticket.status)).length;
    if (count === 0) return [];
    return [
      { label: blocker.label, value: blocker.hint ? `${count}장 · ${blocker.hint}` : `${count}장` },
    ];
  });
  if (walletBalance > 0) {
    rows.push({ label: "지갑 잔액", value: `${formatUsdc(walletBalance)} · 출금 후 탈퇴` });
  }
  const blocked = mock !== "allowed" && rows.length > 0;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="회원 탈퇴" />
      {blocked ? <Blocked rows={rows} /> : <WithdrawForm />}
    </SafeAreaView>
  );
}
