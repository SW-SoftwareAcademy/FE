import { getGetMeQueryKey, useUpdateMyLocale } from "@/shared/api/generated/member/member";
import type { MemberMeResponse } from "@/shared/api/generated/model";
import { queryClient } from "@/shared/api/queryClient";

const meKey = getGetMeQueryKey();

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
      onSuccess: (locale) =>
        queryClient.setQueryData<MemberMeResponse>(meKey, (current) =>
          current ? { ...current, ...locale } : current,
        ),
    },
  });
}
