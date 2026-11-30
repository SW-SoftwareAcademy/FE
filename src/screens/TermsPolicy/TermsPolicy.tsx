import { X } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MenuRow, MenuSection } from "@/features/mypage/components/MenuRow";
import { type PolicyTerm, toPolicyTerms } from "@/features/settings/lib/policyTerms";
import { GetTermsGroup } from "@/shared/api/generated/model";
import { useGetTerms } from "@/shared/api/generated/terms/terms";
import { STALE_TIME } from "@/shared/api/queryClient";
import BackHeader from "@/shared/components/layout/BackHeader";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { colors } from "@/shared/theme/colors";

// 약관 본문 보기 (회원가입 약관 보기 시트와 같은 모양, 동의 대신 닫기)
function TermSheet({ term, onClose }: { term: PolicyTerm | null; onClose: () => void }) {
  const t = useT();
  return (
    <BottomSheet visible={term !== null} onClose={onClose}>
      {term && (
        <View>
          <View className="flex-row items-center">
            <Pressable onPress={onClose} hitSlop={8} accessibilityLabel={t("닫기")}>
              <X size={22} color={colors.ink} />
            </Pressable>
            <Text className="flex-1 pr-[22px] text-center font-bold text-[16px]">{term.title}</Text>
          </View>
          <ScrollView style={{ maxHeight: 360 }} className="mt-5">
            <Text className="text-[14px] leading-[22px] text-sub">{term.body}</Text>
          </ScrollView>
          <Button label="확인" className="mt-6" onPress={onClose} />
        </View>
      )}
    </BottomSheet>
  );
}

export default function TermsPolicy() {
  // 작가 신청 이력이 있으면 작가 약관도 보여 준다
  const showArtist = useSessionStore((state) => {
    const review = state.user?.artistReview;
    return Boolean(review && review !== "none");
  });
  const signup = useGetTerms(
    { group: GetTermsGroup.SIGNUP },
    { query: { staleTime: STALE_TIME.static, select: (data) => toPolicyTerms(data.terms) } },
  );
  const artist = useGetTerms(
    { group: GetTermsGroup.ARTIST },
    {
      query: {
        staleTime: STALE_TIME.static,
        enabled: showArtist,
        select: (data) => toPolicyTerms(data.terms),
      },
    },
  );
  const [viewing, setViewing] = useState<PolicyTerm | null>(null);

  const renderTerms = (terms: PolicyTerm[]) =>
    terms.map((term) => (
      <MenuRow key={term.id} label={term.title} onPress={() => setViewing(term)} />
    ));

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="약관 및 정책" />
      {signup.isPending ? (
        <ActivityIndicator className="pt-20" color={colors.sub} />
      ) : signup.isError ? (
        <QueryErrorView error={signup.error} onRetry={() => signup.refetch()} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          <MenuSection title="서비스 약관">
            {signup.data.length > 0 ? (
              renderTerms(signup.data)
            ) : (
              <Text className="px-5 py-4 text-[13px] text-sub">게시된 약관이 아직 없어요</Text>
            )}
          </MenuSection>
          {showArtist && artist.data && artist.data.length > 0 && (
            <MenuSection title="작가 약관">{renderTerms(artist.data)}</MenuSection>
          )}
        </ScrollView>
      )}
      <TermSheet term={viewing} onClose={() => setViewing(null)} />
    </SafeAreaView>
  );
}
