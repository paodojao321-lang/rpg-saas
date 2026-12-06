import { z } from "zod";

export const draftStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const aiDraftSchema = z.object({
  campaignId: z.string().uuid(),
  content: z.string().trim().min(1).max(4000),
  status: draftStatusSchema.default("pending"),
  createdBy: z.string().uuid(),
  reviewedBy: z.string().uuid().nullable().default(null),
});
export type DraftStatus = z.infer<typeof draftStatusSchema>;

export function transitionDraft(input: { status: DraftStatus; actorIsGameMaster: boolean }, next: DraftStatus): DraftStatus {
  if (!input.actorIsGameMaster) throw new Error("Somente o mestre pode revisar uma narração.");
  if (input.status !== "pending") throw new Error("Este rascunho já foi revisado.");
  if (next === "pending") throw new Error("Informe uma decisão de aprovação ou rejeição.");
  return next;
}
export function visibleToPlayers(status: DraftStatus) { return status === "approved"; }
