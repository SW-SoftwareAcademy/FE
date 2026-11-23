import { useQuery } from "@tanstack/react-query";
import { getStudioShips, type StudioMock } from "@/features/studio/api/studioApi";

export default function useStudioShipsQuery(mock: StudioMock = "default") {
  return useQuery({ queryKey: ["studioShips", mock], queryFn: () => getStudioShips(mock) });
}
