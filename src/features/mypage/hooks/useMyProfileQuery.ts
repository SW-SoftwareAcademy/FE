import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/features/mypage/api/myProfileApi";

export default function useMyProfileQuery() {
  return useQuery({ queryKey: ["myProfile"], queryFn: getMyProfile });
}
