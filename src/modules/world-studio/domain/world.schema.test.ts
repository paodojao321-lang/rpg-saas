import { describe, expect, it } from "vitest";
import { nextWorldVersion, worldSnapshotSchema } from "./world.schema";

describe("snapshots de mundo", () => {
  it("aplica defaults e avança versões sem editar snapshots anteriores", () => {
    expect(worldSnapshotSchema.parse({ title: "Reinos", premise: "Uma fronteira" }).locations).toEqual([]);
    expect(nextWorldVersion(null)).toBe(1);
    expect(nextWorldVersion(8)).toBe(9);
  });
  it("limita conteúdo configurável e rejeita versão inválida", () => {
    expect(worldSnapshotSchema.safeParse({ title: "x", locations: Array(101).fill({ name: "x", description: "" }) }).success).toBe(false);
    expect(() => nextWorldVersion(0)).toThrow();
  });
});
