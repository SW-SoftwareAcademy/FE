import { router } from "expo-router";
import { Platform } from "react-native";
import {
  toIdentityView,
  identityErrorMessage,
} from "@/features/artistAccount/lib/identityVerification";
import {
  getGetMyIdentityVerificationQueryKey,
  useCompleteMyIdentityVerification,
  useGetMyIdentityVerification,
  useStartMyIdentityVerification,
} from "@/shared/api/generated/artist-identity/artist-identity";
import { invalidateApi, STALE_TIME } from "@/shared/api/queryClient";
import { useToastStore } from "@/shared/stores/toastStore";

const IDENTITY_PATH = getGetMyIdentityVerificationQueryKey()[0];

const toast = (message: string) => useToastStore.getState().show(message);

// 포트원 RN SDK 는 웹뷰라 웹에서는 인증창을 열 수 없다
export const canOpenIdentityWindow = Platform.OS !== "web";

// 작가 본인인증 상태 (정산 계좌 예금주 비교용)
export function useIdentityStatus() {
  const query = useGetMyIdentityVerification({ query: { staleTime: STALE_TIME.default } });
  return { ...query, view: toIdentityView(query.data) };
}

// 완료 확인 (인증창에서 돌아오면 · 대기 중인 거래 이어서 확인). 성공·실패 모두 상태를 다시 불러온다
export function useCompleteIdentity() {
  const complete = useCompleteMyIdentityVerification({
    mutation: { onSettled: () => invalidateApi(IDENTITY_PATH) },
  });
  const run = async (identityVerificationId: string) => {
    try {
      await complete.mutateAsync({ identityVerificationId });
      toast("본인인증을 마쳤어요");
      return true;
    } catch (error) {
      toast(identityErrorMessage(error, "본인인증 결과를 확인하지 못했어요"));
      return false;
    }
  };
  return { run, isPending: complete.isPending };
}

// 본인인증 시작 → 인증창 화면으로
export function useStartIdentity() {
  const start = useStartMyIdentityVerification({
    mutation: { onSettled: () => invalidateApi(IDENTITY_PATH) },
  });
  const run = async () => {
    if (!canOpenIdentityWindow) {
      toast("본인인증은 앱에서 진행해 주세요");
      return;
    }
    try {
      const request = await start.mutateAsync();
      if (!request.identityVerificationId || !request.storeId) {
        toast("본인인증을 준비하지 못했어요. 잠시 뒤 다시 시도해 주세요");
        return;
      }
      router.push({
        pathname: "/artist/settlement/identity",
        params: {
          identityVerificationId: request.identityVerificationId,
          storeId: request.storeId,
          channelKey: request.channelKey ?? "",
        },
      });
    } catch (error) {
      toast(
        identityErrorMessage(error, "본인인증을 준비하지 못했어요. 잠시 뒤 다시 시도해 주세요"),
      );
    }
  };
  return { run, isPending: start.isPending };
}
