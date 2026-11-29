import { useMutation } from "@tanstack/react-query";
import { getMyProject } from "@/shared/api/generated/artist-project-studio/artist-project-studio";
import { sendPaymentReminder } from "@/shared/api/generated/payment-reminder/payment-reminder";
import { toCooldownError } from "@/features/artistHome/lib/reminderError";
import { invalidateApi } from "@/shared/api/queryClient";

// 미결제 탑승자에게 다시 알리기 (12시간 쿨다운은 서버가 관리)
// 최신 관리 상세의 version 을 받아 expectedVersion 으로 보낸다
export default function usePaymentReminder() {
  return useMutation({
    mutationKey: ["sendPaymentReminder"],
    mutationFn: async (projectId: string) => {
      const id = Number(projectId);
      const detail = await getMyProject(id);
      try {
        return await sendPaymentReminder(id, { expectedVersion: detail.version ?? 0 });
      } catch (error) {
        throw toCooldownError(error);
      }
    },
    onSettled: (_data, _error, projectId) =>
      invalidateApi("/api/v1/artists/me/dashboard", `/api/v1/artists/me/projects/${projectId}`),
  });
}
