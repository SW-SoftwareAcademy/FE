import { useLocalSearchParams } from "expo-router";
import { FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PassengerRow } from "@/features/shipManage/components/ShipParts";
import useManagedShip from "@/features/shipManage/hooks/useManagedShip";
import BackHeader from "@/shared/components/layout/BackHeader";
import Text from "@/shared/components/ui/Text";

export default function ArtistShipPassengers() {
  const { shipId } = useLocalSearchParams<{ shipId: string }>();
  const managed = useManagedShip(shipId);
  const passengers = managed?.ship.passengers ?? [];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
      <BackHeader title={`탑승자 ${passengers.length}명`} />
      <FlatList
        data={passengers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        ItemSeparatorComponent={() => <View className="h-px bg-line" />}
        renderItem={({ item }) => <PassengerRow passenger={item} showPaid={false} />}
        ListEmptyComponent={
          <Text className="mt-16 text-center text-[14px] text-sub">아직 탑승자가 없어요</Text>
        }
      />
    </SafeAreaView>
  );
}
