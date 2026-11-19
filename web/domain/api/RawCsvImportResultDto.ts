export interface RawNewMerchantDto {
  name: string;
  count: number;
}

export interface RawCsvImportResultDto {
  created: number;
  skipped: number;
  duplicates: number;
  categorized: number;
  uncategorized: number;
  new_merchants: RawNewMerchantDto[];
  errors: string[];
}
