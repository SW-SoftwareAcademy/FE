import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PassengerRow } from "@/features/shipManage/components/ShipParts";
import { useShipPassengers } from "@/features/shipManage/hooks/useManagedShip";
import { getApiErrorMessage } from "@/shared/api/apiError";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

export default function ArtistShipPassengers() {
  const t = useT();
  const { shipId } = useLocalSearchParams<{ shipId: string }>();
  const {
    passengers,
    totalCount,
    isPending,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useShipPassengers(shipId);

  const emptyText = isPending
    ? ""
    : isError
      ? getApiErrorMessage(error, "탑승자를 불러오지 못했어요")
      : "아직 탑승자가 없어요";

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title={t("탑승자 {{n}}명", { n: totalCount })} />
      <FlatList
        data={passengers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        ItemSeparatorComponent={() => <View className="h-px bg-line" />}
        renderItem={({ item }) => <PassengerRow passenger={item} showPaid={false} />}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isPending || isFetchingNextPage ? (
            <ActivityIndicator className="mt-8" color={colors.sub} />
          ) : undefined
        }
        ListEmptyComponent={
          <Text className="mt-16 text-center text-[14px] text-sub">{emptyText}</Text>
        }
      />
    </SafeAreaView>
  );
}
