import { create } from "zustand";
import type { CountryCode } from "@/shared/constants/country";

export interface Address {
  id: string;
  label: string;
  receiver: string;
  phone: string;
  country: Exclude<CountryCode, "ALL">;
  address: string;
  detail: string;
}

export type AddressInput = Omit<Address, "id">;

interface AddressState {
  addresses: Address[];
  defaultId?: string;
  save: (input: AddressInput, makeDefault: boolean, id?: string) => void;
  remove: (id: string) => void;
}

const INITIAL: Address[] = [
  {
    id: "address-home",
    label: "집",
    receiver: "나루터지기",
    phone: "+81 90-1234-5678",
    country: "JP",
    address: "東京都 渋谷区 神宮前 1-2-3",
    detail: "301号",
  },
  {
    id: "address-office",
    label: "회사",
    receiver: "나루터지기",
    phone: "+81 90-1234-5678",
    country: "JP",
    address: "東京都 千代田区 丸の内 2-7-2",
    detail: "",
  },
];

export const useAddressStore = create<AddressState>()((set) => ({
  addresses: INITIAL,
  defaultId: "address-home",
  save: (input, makeDefault, id) =>
    set((state) => {
      const targetId = id ?? `address-${state.addresses.length + 1}-${input.label}`;
      const addresses = id
        ? state.addresses.map((item) => (item.id === id ? { ...input, id } : item))
        : [...state.addresses, { ...input, id: targetId }];
      const defaultId = makeDefault || !state.defaultId ? targetId : state.defaultId;
      return { addresses, defaultId };
    }),
  remove: (id) =>
    set((state) => {
      const addresses = state.addresses.filter((item) => item.id !== id);
      return {
        addresses,
        defaultId: state.defaultId === id ? addresses[0]?.id : state.defaultId,
      };
    }),
}));

export const formatAddress = (item: Address) =>
  [item.address, item.detail].filter(Boolean).join(", ");

export const shortAddress = (item?: Address) =>
  item ? item.address.split(" ").slice(0, 2).join(" ") : "등록된 배송지가 없어요";
