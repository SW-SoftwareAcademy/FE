import { artwork } from "@/features/artist/api/artistMock";
import type { ProposalArtwork, SendProposalRequest } from "@/features/proposal/types";
import { delay } from "@/shared/lib/mock";

export const getProposalArtworks = async (artistId: string): Promise<ProposalArtwork[]> => {
  await delay(300);

  return [
    { id: `${artistId}-leopard`, image: artwork.leopardMinhwa },
    { id: `${artistId}-moon-jar`, image: artwork.moonJarMuseum },
    { id: `${artistId}-lantern`, image: artwork.redLantern },
    { id: `${artistId}-doll`, image: artwork.hanbokDoll },
  ];
};

export const sendProposal = async (request: SendProposalRequest) => {
  await delay(500);

  return { proposalId: `proposal-${request.artistId}-${Date.now()}` };
};
