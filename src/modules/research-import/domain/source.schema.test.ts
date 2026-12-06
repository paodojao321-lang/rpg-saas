import { describe, expect, it } from "vitest";
import { canSearchSource, importFileSchema, sourceCitationSchema } from "./source.schema";

describe("importação segura e pesquisa com fontes", () => {
  it("aceita apenas formatos e tamanhos permitidos", () => {
    expect(importFileSchema.safeParse({ name: "regras.pdf", mimeType: "application/pdf", sizeBytes: 1000 }).success).toBe(true);
    expect(importFileSchema.safeParse({ name: "script.exe", mimeType: "application/pdf", sizeBytes: 1000 }).success).toBe(false);
    expect(importFileSchema.safeParse({ name: "grande.pdf", mimeType: "application/pdf", sizeBytes: 21 * 1024 * 1024 }).success).toBe(false);
  });
  it("mantém citações localizáveis e aplica o escopo antes da pesquisa", () => {
    expect(sourceCitationSchema.safeParse({ title: "Livro", locator: "https://example.invalid", excerpt: "Trecho", page: 12 }).success).toBe(true);
    expect(canSearchSource({ campaignMember: false, sourceAudience: "public", gameMaster: false })).toBe(false);
    expect(canSearchSource({ campaignMember: true, sourceAudience: "gm_only", gameMaster: false })).toBe(false);
  });
});
