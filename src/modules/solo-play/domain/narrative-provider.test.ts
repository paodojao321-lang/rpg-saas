import { describe, expect, it } from "vitest";
import { getNarrativeProvider, localNarrativeProvider } from "./narrative-provider";

describe("provider local de narrativa", () => {
  it("é o padrão e permanece determinístico para testes", async () => {
    expect(getNarrativeProvider()).toBe(localNarrativeProvider);
    await expect(localNarrativeProvider.generate({ campaignName: "Bosque", recentPlayerInput: "abro a porta" })).resolves.toContain("abro a porta");
  });
});
