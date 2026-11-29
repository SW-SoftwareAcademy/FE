import { useMutation } from "@tanstack/react-query";
import { type ProfileDraft, toProfileRequest } from "@/features/mypage/lib/profileRequest";
import { updateMyProfile } from "@/shared/api/generated/member/member";
import { invalidateApi } from "@/shared/api/queryClient";
import { uploadImage } from "@/shared/api/upload";

export type { ProfileDraft };

const uploadProfilePhoto = async (uri: string) =>
  (await uploadImage({ uri }, "PROFILE_IMAGE")).fileId;

export default function useSaveMyProfile() {
  return useMutation({
    mutationKey: ["updateMyProfile"],
    mutationFn: async (input: { draft: ProfileDraft; saved: ProfileDraft }) =>
      updateMyProfile(await toProfileRequest(input.draft, input.saved, uploadProfilePhoto)),
    onSuccess: () => invalidateApi("/api/v1/members/me"),
  });
}
