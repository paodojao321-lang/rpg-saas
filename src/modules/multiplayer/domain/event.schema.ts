import { z } from "zod";

export const campaignEventSchema = z.object({
  idempotencyKey: z.string().uuid(),
  campaignId: z.string().uuid(),
  type: z.enum(["player_action", "gm_narration", "roll", "state_change"]),
  audience: z.enum(["party", "gm_only"]).default("party"),
  payload: z.record(z.string().max(80), z.unknown()).refine((value) => JSON.stringify(value).length <= 8000),
});
export type CampaignEvent = z.infer<typeof campaignEventSchema>;

export function canPublishEvent(input: { actorIsMember: boolean; actorIsGameMaster: boolean; event: Pick<CampaignEvent, "type" | "audience"> }) {
  if (!input.actorIsMember) return false;
  if ((input.event.type === "gm_narration" || input.event.type === "state_change" || input.event.audience === "gm_only") && !input.actorIsGameMaster) return false;
  return true;
}
