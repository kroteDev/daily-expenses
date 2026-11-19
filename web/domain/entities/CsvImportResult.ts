export interface NewMerchant {
  name: string;
  count: number;
}

export interface CsvImportResult {
  created: number;
  skipped: number;
  duplicates: number;
  categorized: number;
  uncategorized: number;
  newMerchants: NewMerchant[];
  errors: string[];
}
