import { z } from "zod";

export const campaignModeSchema = z.enum(["solo", "multiplayer"]);

export const campaignSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da campanha.").max(80),
  mode: campaignModeSchema,
});

export type CampaignInput = z.infer<typeof campaignSchema>;
