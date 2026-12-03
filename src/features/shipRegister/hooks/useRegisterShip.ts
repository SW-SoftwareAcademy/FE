import { useMutation } from "@tanstack/react-query";
import type { ShipDraft } from "@/features/shipRegister/types";
import { toRegistration } from "@/features/shipRegister/lib/toRegistration";
import { createProject } from "@/shared/api/generated/project/project";
import { invalidateApi } from "@/shared/api/queryClient";
import { isLocalUri, uploadImages } from "@/shared/api/upload";

// 화면 순서대로 사진 fileId 를 만든다: 기기 사진은 올리고, 이미 서버에 있는 사진은 fileId 를 그대로 쓴다
const toImageFileIds = async (draft: ShipDraft) => {
  const uploaded = await uploadImages(draft.photos, "PROJECT_IMAGE");
  let next = 0;
  return draft.photos.flatMap((photo) => {
    if (typeof photo !== "string") return [];
    if (isLocalUri(photo)) {
      const id = uploaded[next];
      next += 1;
      return id === undefined ? [] : [id];
    }
    const existing = draft.photoFileIds?.[photo];
    return existing === undefined ? [] : [existing];
  });
};

// 공동제작 등록 (사진 업로드 → 등록)
export default function useRegisterShip() {
  return useMutation({
    mutationKey: ["createProject"],
    mutationFn: async (draft: ShipDraft) => {
      const imageFileIds = await toImageFileIds(draft);
      return createProject(toRegistration(draft, imageFileIds));
    },
    onSuccess: () => invalidateApi("/api/v1/artists/me", "/api/v1/projects", "/api/v1/surveys"),
  });
}
