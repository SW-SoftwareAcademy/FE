import { toAddresses } from "@/features/address/lib/address";
import { useGetMyAddresses } from "@/shared/api/generated/member/member";
import { STALE_TIME } from "@/shared/api/queryClient";

export default function useAddresses() {
  return useGetMyAddresses({ query: { select: toAddresses, staleTime: STALE_TIME.long } });
}
