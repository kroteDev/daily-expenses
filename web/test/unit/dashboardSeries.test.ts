import { describe, expect, it } from "vitest";
import { getCategoryColor, toCategorySeries, toDateSeries } from "@/lib/dashboard";

describe("getCategoryColor", () => {
  it("returns a stable color for the same category regardless of casing or surrounding spaces", () => {
    expect(getCategoryColor("Mercado")).toBe(getCategoryColor(" mercado "));
  });

  it("returns different colors for different categories", () => {
    expect(getCategoryColor("Mercado")).not.toBe(getCategoryColor("Lazer"));
  });

  it("returns an HSL color", () => {
    expect(getCategoryColor("Transporte")).toMatch(/^hsl\(\d+ 68% 42%\)$/);
  });
});

describe("toCategorySeries", () => {
  it("sorts categories by amount, highest first", () => {
    expect(toCategorySeries({ Mercado: 1000, Lazer: 5000, Transporte: 2500 })).toEqual([
      { label: "Lazer", cents: 5000 },
      { label: "Transporte", cents: 2500 },
      { label: "Mercado", cents: 1000 },
    ]);
  });

  it("returns an empty series when there are no expenses", () => {
    expect(toCategorySeries({})).toEqual([]);
  });
});

describe("toDateSeries", () => {
  it("sorts days chronologically regardless of key order and shortens the label", () => {
    expect(toDateSeries({ "2026-10-16": 300, "2026-10-02": 100, "2026-10-09": 200 })).toEqual([
      { label: "02/10", cents: 100 },
      { label: "09/10", cents: 200 },
      { label: "16/10", cents: 300 },
    ]);
  });
});
