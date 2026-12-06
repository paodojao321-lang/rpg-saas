import { describe, expect, it } from "vitest";
import { canIncludeMemory, narrativeMemorySchema } from "./memory.schema";

const secret = { audience: "character" as const, characterId: "11111111-1111-4111-8111-111111111111", validFromTurn: 3, validUntilTurn: 5 };
describe("fronteira de memória narrativa", () => {
  it("segrega segredos por personagem e papel", () => {
    expect(canIncludeMemory(secret, { role: "player", characterIds: [secret.characterId!], turn: 4 })).toBe(true);
    expect(canIncludeMemory(secret, { role: "player", characterIds: [], turn: 4 })).toBe(false);
    expect(canIncludeMemory({ ...secret, audience: "gm_only" }, { role: "player", characterIds: [secret.characterId!], turn: 4 })).toBe(false);
    expect(canIncludeMemory({ ...secret, audience: "gm_only" }, { role: "game_master", characterIds: [], turn: 4 })).toBe(true);
  });
  it("filtra períodos antes de recuperar contexto e valida intervalo", () => {
    expect(canIncludeMemory(secret, { role: "player", characterIds: [secret.characterId!], turn: 2 })).toBe(false);
    expect(canIncludeMemory(secret, { role: "player", characterIds: [secret.characterId!], turn: 6 })).toBe(false);
    expect(narrativeMemorySchema.safeParse({ campaignId: "11111111-1111-4111-8111-111111111111", content: "x", audience: "party", validFromTurn: 5, validUntilTurn: 2 }).success).toBe(false);
  });
});
