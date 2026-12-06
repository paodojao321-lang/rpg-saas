import { describe, expect, it } from "vitest";
import { canPublishEvent, campaignEventSchema } from "./event.schema";

describe("eventos multiplayer", () => {
  it("valida idempotência e impede jogador de publicar narração do mestre", () => {
    const event = { type: "gm_narration" as const, audience: "party" as const };
    expect(canPublishEvent({ actorIsMember: true, actorIsGameMaster: false, event })).toBe(false);
    expect(canPublishEvent({ actorIsMember: true, actorIsGameMaster: true, event })).toBe(true);
    expect(campaignEventSchema.safeParse({ idempotencyKey: "bad", campaignId: "bad", type: "roll", payload: {} }).success).toBe(false);
  });
  it("não permite broadcast a não participante", () => {
    expect(canPublishEvent({ actorIsMember: false, actorIsGameMaster: false, event: { type: "player_action", audience: "party" } })).toBe(false);
  });
});
