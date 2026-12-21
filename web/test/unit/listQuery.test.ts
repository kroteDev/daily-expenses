import { describe, expect, it } from "vitest";
import { buildListHref, parseListPage, parseListPeriod } from "@/lib/listQuery";
import { getPaginationItems } from "@/lib/pagination";

describe("list query parameters", () => {
  it("parses valid page numbers and defaults invalid values to page one", () => {
    expect(parseListPage("3")).toBe(3);
    expect(parseListPage(null)).toBe(1);
    expect(parseListPage("0")).toBe(1);
    expect(parseListPage("-2")).toBe(1);
    expect(parseListPage("not-a-page")).toBe(1);
    expect(parseListPage("999999999999999999999")).toBe(1);
  });

  it("accepts only supported periods", () => {
    expect(parseListPeriod("month")).toBe("month");
    expect(parseListPeriod("invalid")).toBeUndefined();
    expect(parseListPeriod(null)).toBeUndefined();
  });

  it("builds a URL for the selected page and period while preserving other parameters", () => {
    expect(buildListHref("/expenses", new URLSearchParams("sort=-date&page=1"), 3, "month")).toBe(
      "/expenses?sort=-date&page=3&period=month",
    );
  });

  it("omits default pagination values and removes a cleared period", () => {
    expect(buildListHref("/incomings", new URLSearchParams("page=4&period=year"), 1, undefined)).toBe(
      "/incomings",
    );
  });
});

describe("getPaginationItems", () => {
  it("shows all page numbers for a short list", () => {
    expect(getPaginationItems(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("shows nearby pages with ellipses for a long list", () => {
    expect(getPaginationItems(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
  });

  it("fills a one-page gap instead of displaying an ellipsis", () => {
    expect(getPaginationItems(5, 8)).toEqual([1, "ellipsis", 4, 5, 6, 7, 8]);
  });
});
