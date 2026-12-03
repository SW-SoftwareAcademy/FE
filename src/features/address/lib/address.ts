import type { AddressFormValues } from "@/features/address/schema";
import type {
  MemberAddressCreateRequest,
  MemberAddressResponse,
  MemberAddressesResponse,
  MemberAddressUpdateRequest,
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

// 수정 요청: 기본 배송지는 바뀐 때만 보낸다 (true 지정 · false 해제 · 생략 유지)
export const toAddressUpdateRequest = (
  values: AddressFormValues,
  wasDefault: boolean,
): MemberAddressUpdateRequest => {
  const data = toAddressRequest(values);
  return { ...data, isDefault: data.isDefault === wasDefault ? undefined : data.isDefault };
};

// 기본 배송지가 없을 때 새로 추가한 배송지는 서버가 기본으로 정한다
export const willBecomeDefault = (addresses: Address[]) =>
  !addresses.some((item) => item.isDefault);

export const formatAddress = (item: Address) =>
  [item.address, item.detail].filter(Boolean).join(", ");
