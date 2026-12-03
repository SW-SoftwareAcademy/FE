import { toAddressRequest, toAddressUpdateRequest } from "@/features/address/lib/address";
import type { AddressFormValues } from "@/features/address/schema";
import { useCreateMyAddress, useUpdateMyAddress } from "@/shared/api/generated/member/member";
import { invalidateApi } from "@/shared/api/queryClient";

// 배송지 목록과 내 정보의 기본 배송지 요약을 함께 다시 불러온다
export const refreshAddresses = () =>
  invalidateApi("/api/v1/members/me/addresses", "/api/v1/members/me");

export default function useSaveAddress(addressId?: string, wasDefault = false) {
  const create = useCreateMyAddress({ mutation: { onSuccess: refreshAddresses } });
  const update = useUpdateMyAddress({ mutation: { onSuccess: refreshAddresses } });

  const save = (values: AddressFormValues) => {
    if (!addressId) return create.mutateAsync({ data: toAddressRequest(values) });
    return update.mutateAsync({
      addressId: Number(addressId),
      data: toAddressUpdateRequest(values, wasDefault),
    });
  };

  return { save, isSaving: create.isPending || update.isPending };
}
