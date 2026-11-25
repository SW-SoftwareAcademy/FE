import type { AlertKey } from "@/features/settings/store/settingsStore";
import type {
  NotificationSettingsRequest,
  NotificationSettingsResponse,
} from "@/shared/api/generated/model";
import {
  getGetNotificationSettingsQueryKey,
  useGetNotificationSettings,
  useUpdateNotificationSettings,
} from "@/shared/api/generated/notification/notification";
import { queryClient, STALE_TIME } from "@/shared/api/queryClient";
import { parseServerDate } from "@/shared/api/serverDate";

const FIELD: Record<AlertKey, keyof NotificationSettingsRequest> = {
  payment: "paymentAlert",
  deadline: "deadlineAlert",
  newShip: "newProjectAlert",
  production: "productionUpdateAlert",
  marketing: "marketingAlert",
};

const queryKey = getGetNotificationSettingsQueryKey();

const pad = (value: number) => String(value).padStart(2, "0");

// "2026.11.26" 형식
const formatAgreedAt = (value?: string) => {
  const date = parseServerDate(value);
  return date
    ? `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`
    : undefined;
};

const toSettings = (data: NotificationSettingsResponse) => ({
  alerts: Object.fromEntries(
    Object.entries(FIELD).map(([key, field]) => [key, data[field] ?? false]),
  ) as Record<AlertKey, boolean>,
  marketingAgreedAt: formatAgreedAt(data.marketingAgreedAt),
});

export default function useNotificationSettings() {
  const query = useGetNotificationSettings({
    query: { select: toSettings, staleTime: STALE_TIME.long },
  });

  // 토글은 바로 반영하고 실패하면 이전 값으로 되돌린다
  const mutation = useUpdateNotificationSettings({
    mutation: {
      onMutate: async ({ data }) => {
        await queryClient.cancelQueries({ queryKey });
        const previous = queryClient.getQueryData<NotificationSettingsResponse>(queryKey);
        queryClient.setQueryData<NotificationSettingsResponse>(queryKey, { ...previous, ...data });
        return { previous };
      },
      onError: (_error, _variables, context) =>
        queryClient.setQueryData(queryKey, context?.previous),
      onSuccess: (data) => queryClient.setQueryData(queryKey, data),
    },
  });

  const setAlert = (key: AlertKey, value: boolean) =>
    mutation.mutateAsync({ data: { [FIELD[key]]: value } });

  return { ...query, setAlert };
}
