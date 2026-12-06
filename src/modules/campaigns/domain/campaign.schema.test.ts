import { describe, expect, it } from "vitest";
import { campaignSchema } from "./campaign.schema";

describe("campaignSchema", () => {
  it("accepts a named solo campaign", () => {
    expect(campaignSchema.parse({ name: "As brumas de Arken", mode: "solo" })).toEqual({
      name: "As brumas de Arken",
      mode: "solo",
    });
  });

  it("rejects an empty name and unknown campaign mode", () => {
    expect(campaignSchema.safeParse({ name: "  ", mode: "co-op" }).success).toBe(false);
  });
});
