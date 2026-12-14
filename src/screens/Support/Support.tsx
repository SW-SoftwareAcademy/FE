import { router } from "expo-router";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import useFaqs, { type Faq } from "@/features/support/hooks/useFaqs";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

function FaqRow({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) {
  // 꺾쇠: 닫힘 = 위, 펼침 = 아래 (앱 공통)
  const Chevron = open ? ChevronDown : ChevronUp;

  return (
    <View className="border-b border-line">
      <Pressable
        onPress={onToggle}
        className="flex-row items-center gap-3 py-4"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Text
          className={`flex-1 text-[15px] ${open ? "font-bold text-navy" : "font-medium text-ink"}`}
        >
          Q. {faq.question}
        </Text>
        <Chevron size={16} color={colors.sub} />
      </Pressable>
      {open && faq.answer ? (
        <View className="mb-3 rounded-xl bg-card p-3">
          <Text className="text-[13px] leading-[19.5px]">{faq.answer}</Text>
        </View>
      ) : null}
    </View>
  );
}

function FaqList() {
  const { data: faqs = [], isPending, isError, error, refetch } = useFaqs();
  const [openId, setOpenId] = useState<string>();

  if (isPending) return <ActivityIndicator className="pt-10" color={colors.sub} />;
  if (isError) return <QueryErrorView error={error} onRetry={() => refetch()} />;
  if (faqs.length === 0) {
    return <Text className="pt-6 text-[13px] text-sub">등록된 질문이 아직 없어요</Text>;
  }

  return (
    <View className="mt-1.5">
      {faqs.map((faq) => (
        <FaqRow
          key={faq.id}
          faq={faq}
          open={openId === faq.id}
          onToggle={() => setOpenId((prev) => (prev === faq.id ? undefined : faq.id))}
        />
      ))}
    </View>
  );
}

export default function Support() {
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="고객센터" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, flexGrow: 1 }}>
        <Text className="font-bold text-[16px]">자주 묻는 질문</Text>
        <FaqList />
        <View className="mt-auto pb-6 pt-10">
          <Button
            label="1:1 문의하기"
            variant="outline"
            className="h-12"
            onPress={() => {
              if (requireLogin("로그인하고 문의해요")) router.push("/support-inquiry");
            }}
          />
          <Text className="mt-3 text-[12px] text-sub">
            답변이 오면 앱 알림으로 알려드려요 · 평일 10~18시
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
