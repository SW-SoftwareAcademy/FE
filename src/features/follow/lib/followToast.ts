import { useToastStore } from "@/shared/stores/toastStore";

export const showFollowToast = (artistName: string) =>
  useToastStore
    .getState()
    .show(`${artistName} 작가님을 팔로우했어요\n이제 작가의 소식을 실시간으로 받아볼 수 있어요`);
