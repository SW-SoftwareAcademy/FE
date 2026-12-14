import type { ArtistAlertState } from "@/features/artist/types";
import {
  getArtistWait,
  unwaitArtist,
  waitArtist,
} from "@/shared/api/generated/artist-wait-controller/artist-wait-controller";
import type { ArtistWaitResponse } from "@/shared/api/generated/model";

// 없는 작가 기다리기 (GET/PUT/DELETE /artist-waits?name=). 이름은 axios params 로 URL 인코딩된다
export const toArtistAlertState = (response?: ArtistWaitResponse): ArtistAlertState => ({
  waitingCount: response?.count ?? 0,
  alertRequested: response?.waiting ?? false,
});

export const getArtistAlert = async (
  keyword: string,
  signal?: AbortSignal,
): Promise<ArtistAlertState> =>
  toArtistAlertState(await getArtistWait({ name: keyword }, undefined, signal));

// 신청(true)·취소(false). 빈 이름은 보내지 않는다
export const setArtistAlert = async (keyword: string, wait: boolean): Promise<ArtistAlertState> => {
  const name = keyword.trim();
  if (!name) throw new Error("빈 작가 이름");

  return toArtistAlertState(await (wait ? waitArtist({ name }) : unwaitArtist({ name })));
};
