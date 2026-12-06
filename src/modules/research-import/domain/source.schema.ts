import { z } from "zod";

export const importFileSchema = z.object({
  name: z.string().trim().min(1).max(255).refine((name) => /\.(pdf|txt|md)$/i.test(name), "Formato não suportado."),
  mimeType: z.enum(["application/pdf", "text/plain", "text/markdown"]),
  sizeBytes: z.number().int().positive().max(20 * 1024 * 1024),
});
export const sourceCitationSchema = z.object({
  title: z.string().trim().min(1).max(200),
  locator: z.string().trim().min(1).max(500),
  excerpt: z.string().trim().max(1200),
  page: z.number().int().positive().nullable().default(null),
});
export type SourceCitation = z.infer<typeof sourceCitationSchema>;

export function canSearchSource(input: { campaignMember: boolean; sourceAudience: "gm_only" | "party" | "public"; gameMaster: boolean }) {
  return input.campaignMember && (input.gameMaster || input.sourceAudience !== "gm_only");
}
