import type { ArtistHomeData } from "@/features/artistHome/types";
import { useGetArtistDashboard } from "@/shared/api/generated/artist-dashboard/artist-dashboard";
import type { ArtistDashboard as Dashboard } from "@/shared/api/generated/model/artistDashboard";
import { STALE_TIME } from "@/shared/api/queryClient";
import { COUNTRY_LABEL, type CountryCode } from "@/shared/constants/country";

// todos 는 type 별 합집합 (PAYMENT_REMINDER · SHIPMENT · PROPOSAL)
interface DashboardTodo {
  type?: string;
  projectId?: number;
  title?: string;
  pendingCount?: number;
  pendingQuantity?: number;
  paymentDeadline?: string | null;
  canRemind?: boolean;
  nextReminderAvailableAt?: string | null;
  countryCode?: string;
  newCount?: number;
}

export const toArtistHomeData = (dashboard: Dashboard): ArtistHomeData => {
  const todos = (dashboard.todos ?? []) as DashboardTodo[];
  const paying = todos.find((todo) => todo.type === "PAYMENT_REMINDER");
  const shipping = todos.find((todo) => todo.type === "SHIPMENT");
  const country = shipping?.countryCode as CountryCode | undefined;

  return {
    hasShips: (dashboard.projectCount ?? 0) > 0,
    todoCount: dashboard.todoCount ?? todos.length,
    payingShip: paying && {
      id: String(paying.projectId),
      title: paying.title ?? "",
      pendingPeople: paying.pendingCount ?? 0,
      pendingQuantity: paying.pendingQuantity ?? 0,
      paymentDeadline: paying.paymentDeadline ?? undefined,
      canRemind: paying.canRemind ?? false,
      nextReminderAvailableAt: paying.nextReminderAvailableAt ?? undefined,
    },
    shipping: shipping && {
      id: String(shipping.projectId),
      title: shipping.title ?? "",
      countryLabel: country ? (COUNTRY_LABEL[country] ?? country) : "",
    },
  };
};

export default function useArtistHomeQuery(enabled = true) {
  return useGetArtistDashboard(undefined, {
    query: { enabled, select: toArtistHomeData, staleTime: STALE_TIME.short },
  });
}
