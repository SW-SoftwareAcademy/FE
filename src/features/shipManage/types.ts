import type { ArrivalCountry } from "@/features/shipRegister/types";
import type { StudioShipStatus } from "@/features/studio/types";
import type { SurveyTier } from "@/features/survey/types";

export type ManagedStatus = Exclude<StudioShipStatus, "survey">;

export interface ShipCountry {
  code: ArrivalCountry;
  feeLabel: string;
  receiver: string;
}

export interface Passenger {
  id: string;
  nickname: string;
  country: ArrivalCountry;
  quantity: number;
  boardedAt: string;
  paid: boolean;
}

export interface ManagedShip {
  id: string;
  status: ManagedStatus;
  price: number;
  maxPerPerson: number;
  targetAmount: number;
  tiers: SurveyTier[];
  countries: ShipCountry[];
  passengers: Passenger[];
  deadline: string;
  paymentDueLabel?: string;
  paymentExpired?: boolean;
  launchDate?: string;
  expectedShipDate?: string;
  productionStartedAt?: string;
}

export interface Shipment {
  carrier: string;
  tracking: string;
  link: string;
  shipped: boolean;
}

export interface ShipChange {
  status?: ManagedStatus;
  launchDate?: string;
  deadline?: string;
  paymentDueLabel?: string;
  paymentExpired?: boolean;
  productionStartedAt?: string;
  sampleDoneAt?: string;
  samplePhotos?: string[];
  failedConfirmed?: boolean;
  shipments?: Partial<Record<ArrivalCountry, Shipment>>;
}
