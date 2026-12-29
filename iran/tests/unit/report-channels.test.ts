import { describe, expect, it } from "vitest";
import { mergeChannels } from "@/server/modules/reports/service";

describe("sales channels", () => {
  it("gives one row per label, adding up groups that share it", () => {
    const rows = mergeChannels([
      { channel: "dine_in", pos: false, orders: 3, totalCents: 300 },
      { channel: "takeaway", pos: false, orders: 1, totalCents: 50 },
      { channel: "dine_in", pos: true, orders: 2, totalCents: 400 },
      { channel: "takeaway", pos: true, orders: 1, totalCents: 90 },
      { channel: "delivery", pos: true, orders: 1, totalCents: 120 },
      { channel: "delivery", pos: false, orders: 2, totalCents: 200 },
    ]);
    expect(rows).toEqual([
      { key: "pos_table", orders: 2, totalCents: 400 },
      { key: "qr", orders: 4, totalCents: 350 },
      { key: "delivery", orders: 3, totalCents: 320 },
      { key: "pos_takeaway", orders: 1, totalCents: 90 },
    ]);
  });
});
