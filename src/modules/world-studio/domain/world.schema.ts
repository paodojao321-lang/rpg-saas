import { z } from "zod";

export const worldSnapshotSchema = z.object({
  title: z.string().trim().min(1).max(120),
  premise: z.string().trim().max(4000).default(""),
  tone: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  locations: z.array(z.object({ name: z.string().trim().min(1).max(100), description: z.string().trim().max(1000) })).max(100).default([]),
  factions: z.array(z.object({ name: z.string().trim().min(1).max(100), agenda: z.string().trim().max(500) })).max(100).default([]),
});
export type WorldSnapshot = z.infer<typeof worldSnapshotSchema>;

export function nextWorldVersion(previousVersion: number | null): number {
  if (previousVersion !== null && (!Number.isSafeInteger(previousVersion) || previousVersion < 1)) throw new Error("Versão anterior inválida.");
  return (previousVersion ?? 0) + 1;
}
