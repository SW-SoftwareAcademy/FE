import type { AddressFormValues } from "@/features/address/schema";
import type {
  MemberAddressCreateRequest,
  MemberAddressResponse,
  MemberAddressesResponse,
} from "@/shared/api/generated/model";

export interface Address {
  id: string;
  label: string;
  receiver: string;
  phone: string;
  country: string;
  address: string;
  detail: string;
  isDefault: boolean;
}

const toAddress = (item: MemberAddressResponse): Address => ({
  id: String(item.addressId ?? ""),
  label: item.name ?? "",
  receiver: item.recipientName ?? "",
  phone: item.phoneNumber ?? "",
  country: item.countryCode ?? "",
  address: item.address ?? "",
  detail: item.addressDetail ?? "",
  isDefault: item.isDefault ?? false,
});

// 서버가 기본 배송지를 먼저 보내 준다
export const toAddresses = (data: MemberAddressesResponse) => (data.addresses ?? []).map(toAddress);

export const toAddressRequest = ({
  makeDefault,
  ...values
}: AddressFormValues): MemberAddressCreateRequest => ({
  name: values.label,
  recipientName: values.receiver,
  phoneNumber: values.phone,
  countryCode: values.country,
  address: values.address,
  addressDetail: values.detail,
  isDefault: makeDefault,
});

export const formatAddress = (item: Address) =>
  [item.address, item.detail].filter(Boolean).join(", ");
