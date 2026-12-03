import type { ArtistHomeData } from "@/features/artistHome/types";
import { useGetArtistDashboard } from "@/shared/api/generated/artist-dashboard/artist-dashboard";
import type { ArtistDashboard as Dashboard } from "@/shared/api/generated/model/artistDashboard";
import type { ArtistTodo } from "@/shared/api/generated/model/artistTodo";
import type { ArtistTodoPaymentReminder } from "@/shared/api/generated/model/artistTodoPaymentReminder";
import type { ArtistTodoShipment } from "@/shared/api/generated/model/artistTodoShipment";
import { STALE_TIME } from "@/shared/api/queryClient";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";
import { translated } from "@/shared/lib/translation";

// todos 는 type 별 합집합 (PAYMENT_REMINDER · SHIPMENT · PROPOSAL)
const isPaymentReminder = (todo: ArtistTodo): todo is ArtistTodoPaymentReminder =>
  todo.type === "PAYMENT_REMINDER";
const isShipment = (todo: ArtistTodo): todo is ArtistTodoShipment => todo.type === "SHIPMENT";

export const toArtistHomeData = (dashboard: Dashboard): ArtistHomeData => {
  const todos = dashboard.todos ?? [];
  const paying = todos.find(isPaymentReminder);
  const shipping = todos.find(isShipment);
  const country = shipping?.countryCode as CountryCode | undefined;

  return {
    hasShips: (dashboard.projectCount ?? 0) > 0,
    todoCount: dashboard.todoCount ?? todos.length,
    payingShip: paying && {
      id: String(paying.projectId),
      title: translated(paying.translation, "title", paying.title) ?? "",
      pendingPeople: paying.pendingCount ?? 0,
      pendingQuantity: paying.pendingQuantity ?? 0,
      paymentDeadline: paying.paymentDeadline ?? undefined,
      canRemind: paying.canRemind ?? false,
      nextReminderAvailableAt: paying.nextReminderAvailableAt ?? undefined,
    },
    shipping: shipping && {
      id: String(shipping.projectId),
      title: translated(shipping.translation, "title", shipping.title) ?? "",
      countryLabel: country ? (COUNTRY_LABEL[country] ?? country) : "",
    },
  };
};

export default function useArtistHomeQuery(enabled = true) {
  return useGetArtistDashboard(undefined, {
    query: { enabled, select: toArtistHomeData, staleTime: STALE_TIME.short },
  });
}
