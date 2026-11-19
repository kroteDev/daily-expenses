import { describe, expect, it } from "vitest";
import type { RawCsvImportResultDto } from "@/domain/api/RawCsvImportResultDto";
import { rawToCsvImportResult } from "@/infrastructure/api/mappers/csvImportMapper";

describe("rawToCsvImportResult", () => {
  it("keeps the import counters and error messages", () => {
    const raw: RawCsvImportResultDto = {
      created: 86,
      skipped: 4,
      duplicates: 1,
      categorized: 0,
      uncategorized: 86,
      new_merchants: [],
      errors: ["Invalid date: 31/13/2026"],
    };

    expect(rawToCsvImportResult(raw)).toEqual({
      created: 86,
      skipped: 4,
      duplicates: 1,
      categorized: 0,
      uncategorized: 86,
      newMerchants: [],
      errors: ["Invalid date: 31/13/2026"],
    });
  });

  it("maps new merchants from snake_case to camelCase", () => {
    const raw: RawCsvImportResultDto = {
      created: 3,
      skipped: 0,
      duplicates: 0,
      categorized: 1,
      uncategorized: 2,
      new_merchants: [{ name: "FIO CRUZ", count: 2 }],
      errors: [],
    };

    expect(rawToCsvImportResult(raw).newMerchants).toEqual([{ name: "FIO CRUZ", count: 2 }]);
  });
});
