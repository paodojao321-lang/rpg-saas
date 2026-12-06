import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido.").max(254),
  password: z.string().min(8, "A senha deve ter ao menos 8 caracteres.").max(128),
});

export function canReadCampaign(input: { userId: string; ownerId: string; memberIds: readonly string[] }) {
  return input.userId === input.ownerId || input.memberIds.includes(input.userId);
}

export function canManageCampaign(input: { userId: string; ownerId: string }) {
  return input.userId === input.ownerId;
}
