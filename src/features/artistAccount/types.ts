import type { ArtistGenre } from "@/features/artist/types";
import type { ImageAsset } from "@/shared/types/image";

export interface OwnerCharacter {
  title: string;
  description: string;
}

export interface OwnerProfile {
  name: string;
  romanizedName: string;
  introduction: string;
  worldview: string;
  characters: OwnerCharacter[];
  genres: ArtistGenre[];
  channelUrl: string;
  avatar: ImageAsset;
  cover: ImageAsset;
}

export type ArtistNotificationKind = "firstBoarding" | "unpaid" | "deadline" | "paid";

export interface ArtistNotification {
  id: string;
  kind: ArtistNotificationKind;
  title: string;
  body: string;
  timeLabel: string;
  group: "today" | "week";
  shipId: string;
  unread: boolean;
}

export type SettlementState = "waiting" | "done" | "notYet";

export interface SettlementItem {
  id: string;
  settlementId?: string;
  title: string;
  image: ImageAsset;
  summary: string;
  amount?: number;
  state: SettlementState;
  stateLabel: string;
}

export interface SettlementDetail {
  title: string;
  summary: string;
  shippedLabel?: string;
  // 결제 수단별 줄 (예: 카드 결제 · 12개 (5건))
  cardLabel: string;
  cardAmount: number;
  usdcLabel: string;
  usdcAmount: number;
  grossAmount: number;
  feeRate: number;
  feeAmount: number;
  netAmount: number;
  bankLabel?: string;
  bankPaid?: { date: string; amount: number };
  usdcPaid?: { date: string; amount: string; address?: string };
}

export interface PayoutAccounts {
  bank: { name: string; masked: string; holder: string } | null;
  wallet: { address: string } | null;
  version: number;
}
