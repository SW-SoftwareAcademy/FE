import { toAddressRequest } from "@/features/address/lib/address";
import type { AddressFormValues } from "@/features/address/schema";
import { useCreateMyAddress, useUpdateMyAddress } from "@/shared/api/generated/member/member";
import { invalidateApi } from "@/shared/api/queryClient";

// 배송지 목록과 내 정보의 기본 배송지 요약을 함께 다시 불러온다
const refresh = () => invalidateApi("/api/v1/members/me/addresses", "/api/v1/members/me");

export default function useSaveAddress(addressId?: string) {
  const create = useCreateMyAddress({ mutation: { onSuccess: refresh } });
  const update = useUpdateMyAddress({ mutation: { onSuccess: refresh } });

  const save = (values: AddressFormValues) => {
    const data = toAddressRequest(values);
    if (!addressId) return create.mutateAsync({ data });

    // 기본 배송지는 지정할 때만 보낸다 (false 로 해제하는 동작은 명세에 없다)
    return update.mutateAsync({
      addressId: Number(addressId),
      data: { ...data, isDefault: data.isDefault || undefined },
    });
  };

  return { save, isSaving: create.isPending || update.isPending };
}
