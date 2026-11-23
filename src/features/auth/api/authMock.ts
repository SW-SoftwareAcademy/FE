export type AuthProvider = "email" | "google";
export type AccountRole = "fan" | "artist";
export type ArtistReview = "pending" | "approved";

export interface MockAccount {
  email: string;
  password?: string;
  provider: AuthProvider;
  nickname: string;
  role: AccountRole;
  artistReview?: ArtistReview;
}

export interface GoogleAccount {
  name: string;
  email: string;
  color: string;
}

export const INITIAL_ACCOUNTS: MockAccount[] = [
  {
    email: "naru@gmail.com",
    password: "jogakbo123",
    provider: "email",
    nickname: "나루터지기",
    role: "fan",
  },
  { email: "naru.google@gmail.com", provider: "google", nickname: "나루", role: "fan" },
  {
    email: "harin@studio.kr",
    password: "jogakbo123",
    provider: "email",
    nickname: "하린",
    role: "artist",
    artistReview: "approved",
  },
  {
    email: "yunseul@studio.kr",
    password: "jogakbo123",
    provider: "email",
    nickname: "윤슬",
    role: "artist",
    artistReview: "pending",
  },
];

export const GOOGLE_ACCOUNTS: GoogleAccount[] = [
  { name: "나루", email: "naru.google@gmail.com", color: "#3F4A7C" },
  { name: "Naru Kim", email: "naru.kim@gmail.com", color: "#7FA99B" },
];

export const TAKEN_NICKNAMES = ["나루", "하린", "소담", "누리", "다온", "아라", "해솔", "조각보"];

export const NETWORK_ERROR_EMAIL = "offline@test.com";

export const NETWORK_ERROR_NICKNAME = "오프라인";

export const MOCK_CODE = "482913";
