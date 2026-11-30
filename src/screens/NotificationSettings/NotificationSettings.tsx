import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useNotificationSettings from "@/features/notification/hooks/useNotificationSettings";
import type { AlertKey } from "@/features/settings/store/settingsStore";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import Toggle from "@/shared/components/ui/Toggle";
import { useNotificationStore } from "@/shared/stores/notificationStore";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="border-b-8 border-[#F5F3EE] px-5 pb-3 pt-4">
      <Text className="mb-1 font-bold text-[12px] text-sub">{title}</Text>
      {children}
    </View>
  );
}

function ToggleRow({
  title,
  description,
  value,
  onChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const t = useT();
  return (
    <View className="flex-row items-center justify-between py-3">
      <View className="flex-1 pr-3">
        <Text className="font-medium text-[16px]">{title}</Text>
        <Text className="mt-0.5 text-[12px] text-sub">{description}</Text>
      </View>
      <Toggle value={value} onChange={onChange} accessibilityLabel={t(title)} />
    </View>
  );
}

export default function NotificationSettings() {
  const t = useT();
  const { data, isPending, isError, error, refetch, setAlert } = useNotificationSettings();
  const { enabled: deviceEnabled, enable } = useNotificationStore();
  const [confirmPaymentOff, setConfirmPaymentOff] = useState(false);
  const showToast = useToastStore((state) => state.show);

  const save = (key: AlertKey, value: boolean, successMessage?: string) =>
    setAlert(key, value)
      .then(() => successMessage && showToast(successMessage))
      .catch((saveError: unknown) =>
        showToast(getApiErrorMessage(saveError, "알림 설정을 바꾸지 못했어요")),
      );

  const change = (key: AlertKey) => (value: boolean) => {
    if (key === "payment" && !value) {
      setConfirmPaymentOff(true);
      return;
    }
    save(key, value);
  };

  if (isPending || isError) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="알림 설정" />
        {isError ? (
          <QueryErrorView error={error} onRetry={() => refetch()} />
        ) : (
          <ActivityIndicator className="pt-20" color={colors.sub} />
        )}
      </SafeAreaView>
    );
  }

  const { alerts, marketingAgreedAt } = data;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="알림 설정" />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {!deviceEnabled && (
          <Pressable
            onPress={() => enable()}
            className="mx-5 mb-2 mt-2 flex-row items-center rounded-xl border border-coral bg-[#FDF3EF] px-3 py-2.5"
          >
            <View className="flex-1">
              <Text className="font-bold text-[14px]">기기 알림이 꺼져 있어요</Text>
              <Text className="mt-0.5 text-[12px]">결제 알림을 받으려면 설정에서 켜 주세요</Text>
            </View>
            <Text className="font-bold text-[13px]">켜기</Text>
            <ChevronRight size={14} color={colors.ink} />
          </Pressable>
        )}
        <Section title="결제 · 탑승">
          <ToggleRow
            title="결제 알림"
            description="목표 달성 시 결제 기한을 알려드려요 (권장)"
            value={alerts.payment}
            onChange={change("payment")}
          />
          <ToggleRow
            title="마감 임박 알림"
            description="탑승한 배 마감 하루 전"
            value={alerts.deadline}
            onChange={change("deadline")}
          />
        </Section>
        <Section title="작가 소식">
          <ToggleRow
            title="새 공동제작"
            description="팔로우한 작가가 새 배를 띄우면"
            value={alerts.newShip}
            onChange={change("newShip")}
          />
          <ToggleRow
            title="제작 진행 소식"
            description="샘플·제작 과정이 올라오면"
            value={alerts.production}
            onChange={change("production")}
          />
          <Pressable
            onPress={() => router.push("/following")}
            className="flex-row items-center gap-0.5 self-start py-2"
          >
            <Text className="font-medium text-[13px] text-navy">작가별로 따로 설정하기</Text>
            <ChevronRight size={14} color={colors.navy} />
          </Pressable>
        </Section>
        <Section title="혜택 · 마케팅 (선택)">
          <ToggleRow
            title="이벤트·혜택 알림"
            description={
              marketingAgreedAt
                ? t("{{date}} 동의", { date: marketingAgreedAt })
                : "동의하지 않았어요"
            }
            value={alerts.marketing}
            onChange={change("marketing")}
          />
        </Section>
      </ScrollView>
      <ConfirmDialog
        visible={confirmPaymentOff}
        title="결제 알림을 끌까요?"
        description={"목표가 달성돼도 알림이 오지 않아\n결제 기한(24시간)을 놓칠 수 있어요"}
        cancelLabel="유지하기"
        confirmLabel="그래도 끄기"
        destructive
        onCancel={() => setConfirmPaymentOff(false)}
        onConfirm={() => {
          setConfirmPaymentOff(false);
          save("payment", false, "결제 알림을 껐어요 · 내 뱃표에서 결제 기한을 꼭 확인해 주세요");
        }}
      />
    </SafeAreaView>
  );
}
