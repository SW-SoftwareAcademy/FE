import { useQuery } from "@tanstack/react-query";
import { getCoproduction } from "@/features/coproduction/api/coproductionApi";

export default function useCoproductionQuery(id: string) {
  return useQuery({
    queryKey: ["coproduction", id],
    queryFn: () => getCoproduction(id),
    enabled: id.length > 0,
  });
}
