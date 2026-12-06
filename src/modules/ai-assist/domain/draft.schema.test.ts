import { describe, expect, it } from "vitest";
import { transitionDraft, visibleToPlayers } from "./draft.schema";

describe("aprovação de rascunho de mestre IA", () => {
  it("mantém conteúdo pendente/rejeitado fora da audiência de jogadores", () => {
    expect(visibleToPlayers("pending")).toBe(false);
    expect(visibleToPlayers("rejected")).toBe(false);
    expect(visibleToPlayers("approved")).toBe(true);
  });
  it("exige mestre e decisão única sobre estado pendente", () => {
    expect(transitionDraft({ status: "pending", actorIsGameMaster: true }, "approved")).toBe("approved");
    expect(() => transitionDraft({ status: "pending", actorIsGameMaster: false }, "approved")).toThrow();
    expect(() => transitionDraft({ status: "approved", actorIsGameMaster: true }, "rejected")).toThrow();
  });
});
