import {
  type Address,
  toAddressUpdateRequest,
  willBecomeDefault,
} from "@/features/address/lib/address";
import type { AddressFormValues } from "@/features/address/schema";

const values = (makeDefault: boolean): AddressFormValues => ({
  label: "집",
  receiver: "Sato Ken",
  phone: "+81 90-1234-5678",
  country: "JP",
  address: "Tokyo Shibuya 1-2-3",
  detail: "",
  makeDefault,
});

const address = (id: string, isDefault = false): Address => ({
  id,
  label: "집",
  receiver: "Sato Ken",
  phone: "",
  country: "JP",
  address: "",
  detail: "",
  isDefault,
});

describe("배송지 수정 요청", () => {
  it("기본 배송지를 해제하면 false 를 보낸다", () => {
    expect(toAddressUpdateRequest(values(false), true).isDefault).toBe(false);
  });

  it("기본 배송지로 지정하면 true 를 보낸다", () => {
    expect(toAddressUpdateRequest(values(true), false).isDefault).toBe(true);
  });

  it("바뀌지 않았으면 생략해 그대로 둔다", () => {
    expect(toAddressUpdateRequest(values(true), true).isDefault).toBeUndefined();
    expect(toAddressUpdateRequest(values(false), false).isDefault).toBeUndefined();
  });

  it("나머지 칸은 그대로 옮긴다", () => {
    expect(toAddressUpdateRequest(values(false), false)).toMatchObject({
      name: "집",
      recipientName: "Sato Ken",
      countryCode: "JP",
    });
  });
});

describe("새 배송지가 기본이 되는지", () => {
  it("기본 배송지가 없으면 새 배송지가 기본이 된다", () => {
    expect(willBecomeDefault([])).toBe(true);
    expect(willBecomeDefault([address("1"), address("2")])).toBe(true);
  });

  it("기본 배송지가 있으면 그대로 둔다", () => {
    expect(willBecomeDefault([address("1"), address("2", true)])).toBe(false);
  });
});
