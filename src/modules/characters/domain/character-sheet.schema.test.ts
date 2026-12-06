import { describe, expect, it } from "vitest";
import { characterSheetSchema } from "./character-sheet.schema";

describe("fichas de personagem versionáveis", () => {
  it("normaliza campos opcionais mantendo JSON configurável validado", () => {
    expect(characterSheetSchema.parse({ name: "  Arin  ", system: "d20" })).toEqual({
      name: "Arin", system: "d20", attributes: {}, skills: {}, notes: "",
    });
  });

  it("rejeita valores não numéricos e campos fora dos limites", () => {
    expect(characterSheetSchema.safeParse({ name: "A", system: "x", attributes: { força: "alto" } }).success).toBe(false);
    expect(characterSheetSchema.safeParse({ name: "A", system: "x", notes: "n".repeat(10001) }).success).toBe(false);
  });
});
