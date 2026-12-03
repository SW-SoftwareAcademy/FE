import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useAddresses from "@/features/address/hooks/useAddresses";
import useDeleteAddress from "@/features/address/hooks/useDeleteAddress";
import { type Address, formatAddress } from "@/features/address/lib/address";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

export default function Addresses() {
  const { data: addresses = [], isPending, isError, error, refetch } = useAddresses();
  const { remove, isDeleting } = useDeleteAddress();
  const showToast = useToastStore((state) => state.show);
  const [deleting, setDeleting] = useState<Address | null>(null);

  const confirmDelete = async () => {
    if (!deleting || isDeleting) return;
    try {
      await remove(deleting.id);
      showToast("배송지를 삭제했어요");
    } catch (error) {
      showToast(getApiErrorMessage(error, "배송지를 삭제하지 못했어요"));
    } finally {
      setDeleting(null);
    }
  };

  if (isPending || isError) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
        <BackHeader title="배송지" />
        {isError ? (
          <QueryErrorView error={error} onRetry={() => refetch()} />
        ) : (
          <ActivityIndicator className="pt-20" color={colors.sub} />
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="배송지" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
      >
        {addresses.length === 0 && (
          <Text className="py-10 text-center text-[13px] text-sub">
            아직 등록한 배송지가 없어요{"\n"}결제 전에 받을 곳을 꼭 등록해 주세요
          </Text>
        )}
        {addresses.map((item) => (
          <View key={item.id} className="border-b border-line py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Text className="font-bold text-[16px]">{item.label}</Text>
                {item.isDefault && (
                  <View className="rounded-md bg-[#EEF0F7] px-1.5 py-0.5">
                    <Text className="font-bold text-[12px] text-navy">기본 배송지</Text>
                  </View>
                )}
              </View>
              <View className="flex-row items-center gap-4">
                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/addresses/form", params: { addressId: item.id } })
                  }
                  hitSlop={8}
                >
                  <Text className="font-medium text-[13px] text-navy">수정</Text>
                </Pressable>
                <Pressable onPress={() => setDeleting(item)} hitSlop={8}>
                  <Text className="font-medium text-[13px] text-sub">삭제</Text>
                </Pressable>
              </View>
            </View>
            <Text className="mt-2 text-[12px] text-sub">
              {item.receiver} · {item.phone}
            </Text>
            <Text className="mt-1.5 text-[14px]">{formatAddress(item)}</Text>
          </View>
        ))}
        <Pressable
          onPress={() => router.push("/addresses/form")}
          className="mt-4 h-12 flex-row items-center justify-center gap-1.5 rounded-xl border border-navy"
        >
          <Plus size={16} color={colors.navy} />
          <Text className="font-bold text-[15px] text-navy">배송지 추가</Text>
        </Pressable>
      </ScrollView>

      <ConfirmDialog
        visible={deleting !== null}
        title="이 배송지를 삭제할까요?"
        description={
          deleting?.isDefault
            ? "기본 배송지가 없어져요.\n다른 배송지를 기본으로 다시 정해 주세요"
            : undefined
        }
        confirmLabel="삭제하기"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}
