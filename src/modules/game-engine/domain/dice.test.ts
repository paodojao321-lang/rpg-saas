import { describe, expect, it } from "vitest";
import { rollDice } from "./dice";

describe("motor de rolagem", () => {
  it("calcula dados e modificador com RNG determinístico", () => {
    const results = [3, 5];
    expect(rollDice("2d6 + 4", () => results.shift()!)).toMatchObject({ dice: [3, 5], modifier: 4, total: 12, critical: null, expression: "2d6+4" });
  });
  it("marca crítico apenas em rolagem unitária", () => {
    expect(rollDice("1d20", () => 20).critical).toBe("success");
    expect(rollDice("1d20", () => 1).critical).toBe("failure");
    expect(rollDice("2d20", () => 20).critical).toBe(null);
  });
  it("rejeita notação inválida e limites abusivos", () => {
    expect(() => rollDice("20d0", () => 1)).toThrow();
    expect(() => rollDice("101d6", () => 1)).toThrow();
    expect(() => rollDice("d20; DROP TABLE", () => 1)).toThrow();
  });
});
