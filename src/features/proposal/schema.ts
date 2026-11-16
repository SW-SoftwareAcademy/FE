import { z } from "zod";
import { MESSAGE_MAX_LENGTH } from "@/features/proposal/constants";

export const proposalSchema = z.object({
  goodsType: z.enum(["keyring", "sticker", "postcard", "acrylicStand", "etc"]),
  artworkId: z.string().min(1),
  message: z.string().trim().min(1).max(MESSAGE_MAX_LENGTH),
  priceRange: z.enum(["under5", "from5to15", "over15"]).optional(),
});

export type ProposalFormValues = z.infer<typeof proposalSchema>;
