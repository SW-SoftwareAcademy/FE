import { getGetMeQueryKey, useUpdateMyLocale } from "@/shared/api/generated/member/member";
import type { MemberMeResponse } from "@/shared/api/generated/model";
import { queryClient } from "@/shared/api/queryClient";

const meKey = getGetMeQueryKey();

// 내 정보는 응답으로 바로 채웠으니 다시 받지 않는다
export const isOtherThanMe = ({ queryKey }: { queryKey: readonly unknown[] }) =>
  queryKey[0] !== meKey[0];

// 언어·통화는 내 정보 캐시에 바로 반영하고 실패하면 되돌린다
export default function useUpdateLocale() {
  return useUpdateMyLocale({
    mutation: {
      onMutate: async ({ data }) => {
        await queryClient.cancelQueries({ queryKey: meKey });
        const previous = queryClient.getQueryData<MemberMeResponse>(meKey);
        if (previous) {
          queryClient.setQueryData<MemberMeResponse>(meKey, {
            ...previous,
            countryCode: data.countryCode ?? previous.countryCode,
            preferredLanguage: data.preferredLanguage ?? previous.preferredLanguage,
            displayCurrency: data.displayCurrency ?? previous.displayCurrency,
          });
        }
        return { previous };
      },
      onError: (_error, _variables, context) => {
        if (context?.previous) queryClient.setQueryData(meKey, context.previous);
      },
      onSuccess: (locale, { data }) => {
        queryClient.setQueryData<MemberMeResponse>(meKey, (current) =>
          current ? { ...current, ...locale } : current,
        );
        // 표시 통화·국가가 바뀌면 서버가 환산한 금액(display*)·견적이 담긴 캐시를 모두 다시 받는다
        if (data.displayCurrency || data.countryCode) {
          void queryClient.invalidateQueries({ predicate: isOtherThanMe });
        }
      },
    },
  });
}
