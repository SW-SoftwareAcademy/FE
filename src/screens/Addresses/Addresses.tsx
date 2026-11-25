import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useAddresses from "@/features/address/hooks/useAddresses";
import { formatAddress } from "@/features/address/lib/address";
import BackHeader from "@/shared/components/layout/BackHeader";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

export default function Addresses() {
  const { data: addresses = [], isPending, isError, error, refetch } = useAddresses();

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
              <Pressable
                onPress={() =>
                  router.push({ pathname: "/addresses/form", params: { addressId: item.id } })
                }
                hitSlop={8}
              >
                <Text className="font-medium text-[13px] text-navy">수정</Text>
              </Pressable>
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
    </SafeAreaView>
  );
}
