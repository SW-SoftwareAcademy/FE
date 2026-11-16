import { useMutation } from "@tanstack/react-query";
import { sendProposal } from "@/features/proposal/api/proposalApi";

export default function useSendProposalMutation() {
  return useMutation({ mutationFn: sendProposal });
}
