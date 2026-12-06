import { z } from "zod";

export const characterSheetSchema = z.object({
  name: z.string().trim().min(1).max(80),
  system: z.string().trim().min(1).max(40),
  attributes: z.record(z.string().trim().min(1).max(40), z.number().finite().min(-100).max(100)).default({}),
  skills: z.record(z.string().trim().min(1).max(60), z.number().finite().min(-100).max(100)).default({}),
  notes: z.string().max(10_000).default(""),
});

export type CharacterSheet = z.infer<typeof characterSheetSchema>;
