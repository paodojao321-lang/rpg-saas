import { describe, expect, it } from "vitest";
import { campaignMapFileSchema, campaignMapStoragePath, detectCampaignMapMimeType, MAX_CAMPAIGN_MAP_SIZE } from "./map.schema";

describe("mapa privado da campanha", () => {
  it("aceita formatos raster permitidos e rejeita SVG e arquivos grandes", () => {
    expect(campaignMapFileSchema.safeParse(new File([new Uint8Array([1])], "mapa.png", { type: "image/png" })).success).toBe(true);
    expect(campaignMapFileSchema.safeParse(new File(["<svg />"], "mapa.svg", { type: "image/svg+xml" })).success).toBe(false);
    expect(campaignMapFileSchema.safeParse(new File([new Uint8Array(MAX_CAMPAIGN_MAP_SIZE + 1)], "mapa.jpg", { type: "image/jpeg" })).success).toBe(false);
  });

  it("confere a assinatura real do arquivo, não só o MIME informado", () => {
    expect(detectCampaignMapMimeType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(detectCampaignMapMimeType(new Uint8Array([0xff, 0xd8, 0xff]))).toBe("image/jpeg");
    expect(detectCampaignMapMimeType(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("image/webp");
    expect(detectCampaignMapMimeType(new Uint8Array([1, 2, 3]))).toBeNull();
  });

  it("isola objetos na pasta da campanha e usa extensão derivada do MIME validado", () => {
    expect(campaignMapStoragePath("campaign", "map", "image/webp")).toBe("campaign/map.webp");
  });
});
