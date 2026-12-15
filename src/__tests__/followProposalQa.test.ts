import { getArtistAlert, setArtistAlert } from "@/features/artist/api/artistApi";
import { changeFollow } from "@/features/follow/lib/changeFollow";
import { useFollowStateStore } from "@/features/follow/store/followStateStore";
import { newsListTarget } from "@/features/news/lib/newsTarget";
import { toProposalBody } from "@/features/proposal/hooks/useSendProposalMutation";
import { artworkLabel, toProposalArtworks } from "@/features/proposal/lib/artworkLabel";
import { toArtistRanking } from "@/features/ranking/lib/mappers";
import {
  followArtist,
  getGetArtistQueryKey,
  unfollowArtist,
} from "@/shared/api/generated/artist/artist";
import {
  getArtistWait,
  unwaitArtist,
  waitArtist,
} from "@/shared/api/generated/artist-wait-controller/artist-wait-controller";
import { queryClient } from "@/shared/api/queryClient";

jest.mock("@/shared/lib/storage", () => ({
  zustandStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
  tokenStorage: {
    getAccessToken: () => undefined,
    getRefreshToken: () => undefined,
    setTokens: () => undefined,
    clear: () => undefined,
  },
}));

jest.mock("@/shared/api/generated/artist/artist", () => ({
  ...jest.requireActual("@/shared/api/generated/artist/artist"),
  followArtist: jest.fn(),
  unfollowArtist: jest.fn(),
}));

jest.mock("@/shared/api/generated/artist-wait-controller/artist-wait-controller", () => ({
  getArtistWait: jest.fn(),
  waitArtist: jest.fn(),
  unwaitArtist: jest.fn(),
}));

const mocked = <T extends (...args: never[]) => unknown>(fn: T) => fn as unknown as jest.Mock;

afterEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
  useFollowStateStore.setState({ overrides: {} });
});

describe("팔로우 상태 동기화 (#55·64·131)", () => {
  it("랭킹 카드는 서버의 following 값을 쓴다", () => {
    const ranking = toArtistRanking(
      {
        rankings: [
          { rank: 1, artist: { artistId: 3, name: "Mint Fox" }, following: true },
          { rank: 2, artist: { artistId: 4, name: "하늘조각" }, following: false },
        ],
      },
      "followerGrowth",
    );

    expect(ranking.entries.map((entry) => entry.artist.following)).toEqual([true, false]);
  });

  it("언팔로우 성공 시 모든 화면이 보는 상태·프로필 팔로워 수를 서버 값으로 맞춘다", async () => {
    useFollowStateStore.getState().setFollowing("3", true);
    queryClient.setQueryData(getGetArtistQueryKey(3), { following: true, followerCount: 10 });
    mocked(unfollowArtist).mockResolvedValue({ artistId: 3, following: false, followerCount: 9 });

    await changeFollow(3, false);

    expect(unfollowArtist).toHaveBeenCalledWith(3);
    expect(useFollowStateStore.getState().overrides["3"]).toBe(false);
    expect(queryClient.getQueryData(getGetArtistQueryKey(3))).toMatchObject({
      following: false,
      followerCount: 9,
    });
  });

  it("되돌리기(다시 팔로우)는 실제 PUT 을 부르고, 실패하면 낙관 갱신을 되돌린다", async () => {
    useFollowStateStore.getState().setFollowing("3", false);
    queryClient.setQueryData(getGetArtistQueryKey(3), { following: false, followerCount: 9 });
    mocked(followArtist).mockRejectedValue(new Error("network"));

    const pending = changeFollow(3, true);
    // 응답 전에는 팔로잉으로 먼저 보여 준다
    expect(useFollowStateStore.getState().overrides["3"]).toBe(true);
    await expect(pending).rejects.toThrow("network");

    expect(followArtist).toHaveBeenCalledWith(3);
    expect(useFollowStateStore.getState().overrides["3"]).toBe(false);
    expect(queryClient.getQueryData(getGetArtistQueryKey(3))).toMatchObject({
      following: false,
      followerCount: 9,
    });
  });
});

describe("작가 기다리기 (#59)", () => {
  it("서버 count·waiting 을 그대로 보여 준다 (고정 12명 없음)", async () => {
    mocked(getArtistWait).mockResolvedValue({ name: "별숲 수채화", count: 1, waiting: true });

    await expect(getArtistAlert("별숲 수채화")).resolves.toEqual({
      waitingCount: 1,
      alertRequested: true,
    });

    mocked(getArtistWait).mockResolvedValue({ name: "처음 이름" });
    await expect(getArtistAlert("처음 이름")).resolves.toEqual({
      waitingCount: 0,
      alertRequested: false,
    });
  });

  it("신청은 PUT, 취소는 DELETE 로 보내고 빈 이름은 보내지 않는다", async () => {
    mocked(waitArtist).mockResolvedValue({ count: 2, waiting: true });
    mocked(unwaitArtist).mockResolvedValue({ count: 1, waiting: false });

    await expect(setArtistAlert(" Mint Fox ", true)).resolves.toEqual({
      waitingCount: 2,
      alertRequested: true,
    });
    expect(waitArtist).toHaveBeenCalledWith({ name: "Mint Fox" });

    await setArtistAlert("Mint Fox", false);
    expect(unwaitArtist).toHaveBeenCalledWith({ name: "Mint Fox" });

    await expect(setArtistAlert("   ", true)).rejects.toThrow();
    expect(waitArtist).toHaveBeenCalledTimes(1);
  });
});

describe("작가 소식 모두 보기 (#53)", () => {
  const stories = [
    { artistId: "8", name: "별빛소품실", avatar: "", badge: null },
    { artistId: "3", name: "Mint Fox", avatar: "", badge: null },
  ];

  it("한 작가 것이면 그 작가의 목록, 여러 작가면 팔로잉 작가 목록", () => {
    expect(newsListTarget(stories, "ships", ["8", "8"])).toEqual({
      pathname: "/artists/[artistId]",
      params: { artistId: "8", tab: "ships" },
    });
    // 팔로우 작가 줄에 없는 작가여도 서버 artistId 로 바로 간다
    expect(newsListTarget([], "ships", ["21"])).toEqual({
      pathname: "/artists/[artistId]",
      params: { artistId: "21", tab: "ships" },
    });
    expect(newsListTarget(stories, "ships", ["8", "3"])).toEqual({
      pathname: "/following",
    });
    // artistId 가 빠진 항목이 있으면 팔로잉 목록
    expect(newsListTarget(stories, "ships", ["8", ""])).toEqual({ pathname: "/following" });
    expect(newsListTarget(stories, "posts")).toEqual({ pathname: "/following" });
    expect(newsListTarget(stories.slice(0, 1), "posts")).toEqual({
      pathname: "/artists/[artistId]",
      params: { artistId: "8", tab: "posts" },
    });
  });
});

describe("굿즈 제안 작품 (#74·222)", () => {
  it("작품 선택지는 게시물 실제 내용 요약·사진 ('작품 1/2/3' 없음)", () => {
    const post = (id: string, content: string, images: string[] = []) => ({
      id,
      createdAt: "",
      content,
      images,
      likeCount: 0,
      commentCount: 0,
    });
    const artworks = toProposalArtworks([
      post("1", "\n  달토끼 키링 시안\n두 번째 줄", ["https://x/1.jpg"]),
      post("2", "글만 있는 게시물"),
      post("3", "   "),
    ]);

    expect(artworks).toEqual([
      { id: "1", image: "https://x/1.jpg", label: "달토끼 키링 시안" },
      { id: "2", image: undefined, label: "글만 있는 게시물" },
    ]);
    expect(artworkLabel("가".repeat(40))).toBe(`${"가".repeat(30)}…`);
  });

  it("게시물을 고르면 referencePostId, 직접 입력이면 referenceText 를 보낸다", () => {
    const base = { artistId: "8", goodsType: "keyring" as const, message: " 만들어 주세요 " };

    expect(toProposalBody({ ...base, artworkId: "41" })).toMatchObject({
      referencePostId: 41,
      referenceText: undefined,
      message: "만들어 주세요",
    });
    expect(
      toProposalBody({ ...base, artworkId: "custom", referenceText: " 겨울 고양이 " }),
    ).toMatchObject({ referencePostId: undefined, referenceText: "겨울 고양이" });
    expect(toProposalBody({ ...base, artworkId: "custom", referenceText: "  " })).toMatchObject({
      referencePostId: undefined,
      referenceText: undefined,
    });
  });
});
