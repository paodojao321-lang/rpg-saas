import { randomInt } from "node:crypto";
import { z } from "zod";

const diceNotation = /^\s*(\d{1,3})\s*d\s*(\d{1,4})(?:\s*([+-])\s*(\d{1,5}))?\s*$/i;
const rngSchema = z.function({ input: [z.number(), z.number()], output: z.number().int() });

export type DiceRoll = {
  expression: string;
  dice: number[];
  modifier: number;
  total: number;
  critical: "success" | "failure" | null;
};

export function rollDice(expression: string, rng: (min: number, max: number) => number = (min, max) => randomInt(min, max + 1)): DiceRoll {
  const parsed = diceNotation.exec(expression);
  if (!parsed) throw new Error("Notação inválida. Use, por exemplo, 2d6+3.");
  const count = Number(parsed[1]);
  const sides = Number(parsed[2]);
  const amount = Number(parsed[4] ?? 0) * (parsed[3] === "-" ? -1 : 1);
  if (count < 1 || count > 100 || sides < 2 || sides > 1000 || Math.abs(amount) > 10_000) {
    throw new Error("Rolagem fora dos limites permitidos.");
  }
  const random = rngSchema.parse(rng);
  const dice = Array.from({ length: count }, () => {
    const result = random(1, sides);
    if (result < 1 || result > sides) throw new Error("Gerador aleatório retornou valor fora do intervalo.");
    return result;
  });
  const total = dice.reduce((sum, value) => sum + value, amount);
  const critical = count === 1 && dice[0] === sides ? "success" : count === 1 && dice[0] === 1 ? "failure" : null;
  return { expression: `${count}d${sides}${amount > 0 ? `+${amount}` : amount || ""}`, dice, modifier: amount, total, critical };
}
