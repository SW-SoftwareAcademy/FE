import { useLocalSearchParams } from "expo-router";
import AddressForm from "@/screens/AddressForm/AddressForm";

export default function AddressFormRoute() {
  const { addressId } = useLocalSearchParams<{ addressId?: string }>();

  return <AddressForm key={addressId ?? "new"} />;
}
