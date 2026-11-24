import type { ArtistHomeData } from "@/features/artistHome/types";
import { useShipManageStore } from "@/features/shipManage/store/shipManageStore";

export default function useLiveTodos(data: ArtistHomeData | undefined) {
  const changes = useShipManageStore((state) => state.changes);
  if (!data) return data;

  const payingStatus = data.payingShip && changes[data.payingShip.id]?.status;
  const shippingStatus = data.shipping && changes[data.shipping.id]?.status;

  return {
    ...data,
    payingShip: payingStatus && payingStatus !== "paying" ? undefined : data.payingShip,
    shipping: shippingStatus && shippingStatus !== "made" ? undefined : data.shipping,
  };
}
