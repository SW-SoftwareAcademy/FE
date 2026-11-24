import type { ArtistGenre } from "@/features/artist/types";
import type { ArtistPost } from "@/features/artistProfile/types";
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

export interface OwnerPost extends ArtistPost {
  shipId?: string;
  notified?: boolean;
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
  title: string;
  image: ImageAsset;
  summary: string;
  amount?: number;
  state: SettlementState;
  stateLabel: string;
  cardQuantity: number;
  cardAmount: number;
  usdcQuantity: number;
  usdcAmount: number;
  shippedLabel?: string;
  bankPaid?: { date: string; amount: number };
  usdcPaid?: { date: string; amount: string };
}

export interface PayoutAccounts {
  bank: { name: string; last4: string; holder: string };
  wallet: { address: string };
}
