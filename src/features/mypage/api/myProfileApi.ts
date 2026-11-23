import { MY_PROFILE } from "@/features/mypage/api/myProfileMock";
import type { MyProfile } from "@/features/mypage/types";
import { delay } from "@/shared/lib/mock";

export const getMyProfile = async (): Promise<MyProfile> => {
  await delay(400);

  return MY_PROFILE;
};
