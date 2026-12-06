import { describe, expect, it } from "vitest";
import { canManageCampaign, canReadCampaign } from "./access-policy";

describe("políticas de acesso de campanha", () => {
  it("permite leitura apenas ao proprietário e participantes", () => {
    expect(canReadCampaign({ userId: "owner", ownerId: "owner", memberIds: [] })).toBe(true);
    expect(canReadCampaign({ userId: "player", ownerId: "owner", memberIds: ["player"] })).toBe(true);
    expect(canReadCampaign({ userId: "outsider", ownerId: "owner", memberIds: ["player"] })).toBe(false);
  });

  it("reserva gerenciamento ao proprietário", () => {
    expect(canManageCampaign({ userId: "owner", ownerId: "owner" })).toBe(true);
    expect(canManageCampaign({ userId: "player", ownerId: "owner" })).toBe(false);
  });
});
