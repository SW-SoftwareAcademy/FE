import { useArtistApplyStore } from "@/features/artistApply/store/artistApplyStore";
import type { SessionUser } from "@/shared/stores/sessionStore";

export const syncArtistStatus = (user: SessionUser) => {
  const { setStatus } = useArtistApplyStore.getState();
  if (user.role !== "artist") {
    setStatus("none");
    return;
  }
  setStatus(user.artistReview === "approved" ? "approved" : "pending");
};
