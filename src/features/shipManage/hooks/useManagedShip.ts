import { useMemo } from "react";
import { resolveShip } from "@/features/shipManage/lib/shipState";
import { useShipManageStore } from "@/features/shipManage/store/shipManageStore";
import { useShipRegisterStore } from "@/features/shipRegister/store/shipRegisterStore";
import { STUDIO_SHIPS } from "@/features/studio/api/studioMock";

export default function useManagedShip(id: string | undefined) {
  const registered = useShipRegisterStore((state) => state.registered);
  const change = useShipManageStore((state) => (id ? state.changes[id] : undefined));
  const update = useShipManageStore((state) => state.change);

  return useMemo(() => {
    if (!id) return null;
    const ship = resolveShip(id, registered, change);
    const listItem =
      STUDIO_SHIPS.find((item) => item.id === id) ?? registered.find((item) => item.id === id);
    if (!ship || !listItem) return null;
    return {
      ship,
      title: listItem.title,
      image: listItem.image,
      change: change ?? {},
      update: (patch: Parameters<typeof update>[1]) => update(id, patch),
    };
  }, [id, registered, change, update]);
}
