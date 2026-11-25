import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import type { SessionUser } from "@/shared/stores/sessionStore";

export const syncArtistStatus = (user: SessionUser) => {
  const { setStatus } = useArtistApplyStore.getState();
  if (user.role !== "artist") {
    setStatus("none");
    return;
  }
  setStatus(user.artistReview ?? "pending");
};

// 작가 계정인데 신청 이력이 없으면 로그인·가입 뒤 작가 신청 화면으로 보낸다
export const needsArtistApply = (user: SessionUser) =>
  user.role === "artist" && user.artistReview === "none";
