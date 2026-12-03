import { refreshAddresses } from "@/features/address/hooks/useSaveAddress";
import { useDeleteMyAddress } from "@/shared/api/generated/member/member";

// 기본 배송지를 지워도 서버가 다른 배송지를 기본으로 올리지 않는다
export default function useDeleteAddress() {
  const remove = useDeleteMyAddress({ mutation: { onSuccess: refreshAddresses } });
  return {
    remove: (addressId: string) => remove.mutateAsync({ addressId }),
    isDeleting: remove.isPending,
  };
}
