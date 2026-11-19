import type { RawCsvImportResultDto } from "@/domain/api/RawCsvImportResultDto";
import type { CsvImportResult } from "@/domain/entities/CsvImportResult";

export function rawToCsvImportResult(raw: RawCsvImportResultDto): CsvImportResult {
  return {
    created: raw.created,
    skipped: raw.skipped,
    duplicates: raw.duplicates,
    categorized: raw.categorized,
    uncategorized: raw.uncategorized,
    newMerchants: raw.new_merchants.map((merchant) => ({
      name: merchant.name,
      count: merchant.count,
    })),
    errors: raw.errors,
  };
}
