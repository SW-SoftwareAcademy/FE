import { AGE_GROUP_CODE, type AgeGroup } from "@/features/auth/constants";
import type { MemberProfileUpdateRequest } from "@/shared/api/generated/model";

export interface ProfileDraft {
  nickname: string;
  age?: AgeGroup;
  // 서버 주소(기존 사진) 또는 기기에서 고른 사진
  photo?: string;
}

const isLocalPhoto = (uri: string) => !/^https?:/.test(uri);

// 바뀐 값만 보낸다. 새로 고른 사진만 올려서 fileId 로 바꾼다
export const toProfileRequest = async (
  draft: ProfileDraft,
  saved: ProfileDraft,
  uploadPhoto: (uri: string) => Promise<number | undefined>,
): Promise<MemberProfileUpdateRequest> => {
  const request: MemberProfileUpdateRequest = {};
  if (draft.nickname !== saved.nickname) request.nickname = draft.nickname;
  if (draft.age && draft.age !== saved.age) request.ageGroup = AGE_GROUP_CODE[draft.age];
  if (draft.photo && draft.photo !== saved.photo && isLocalPhoto(draft.photo)) {
    request.profileImageFileId = await uploadPhoto(draft.photo);
  }
  return request;
};
