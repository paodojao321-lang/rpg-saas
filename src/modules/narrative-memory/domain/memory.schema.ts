import { z } from "zod";

export const memoryAudienceSchema = z.enum(["gm_only", "character", "party", "public"]);
export const narrativeMemorySchema = z.object({
  campaignId: z.string().uuid(),
  content: z.string().trim().min(1).max(4000),
  audience: memoryAudienceSchema,
  characterId: z.string().uuid().nullable().default(null),
  validFromTurn: z.number().int().min(0).default(0),
  validUntilTurn: z.number().int().min(0).nullable().default(null),
}).refine((memory) => memory.validUntilTurn === null || memory.validUntilTurn >= memory.validFromTurn, { message: "Período narrativo inválido." });
export type NarrativeMemory = z.infer<typeof narrativeMemorySchema>;

export function canIncludeMemory(memory: Pick<NarrativeMemory, "audience" | "characterId" | "validFromTurn" | "validUntilTurn">, viewer: { role: "game_master" | "player"; characterIds: readonly string[]; turn: number }) {
  const inPeriod = memory.validFromTurn <= viewer.turn && (memory.validUntilTurn === null || memory.validUntilTurn >= viewer.turn);
  if (!inPeriod) return false;
  if (viewer.role === "game_master") return true;
  if (memory.audience === "gm_only") return false;
  if (memory.audience === "character") return memory.characterId !== null && viewer.characterIds.includes(memory.characterId);
  return true;
}
