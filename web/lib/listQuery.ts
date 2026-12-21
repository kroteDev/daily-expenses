import type { Period } from "@/domain/repositories/ListOptions";

const PERIODS: readonly Period[] = ["today", "week", "month", "year"];

export function parseListPage(value: string | null): number {
  if (!value || !/^[1-9]\d*$/.test(value)) return 1;

  const page = Number(value);
  return Number.isSafeInteger(page) ? page : 1;
}

export function parseListPeriod(value: string | null): Period | undefined {
  return PERIODS.find((period) => period === value);
}

export function buildListHref(
  pathname: string,
  currentParams: URLSearchParams,
  page: number,
  period: Period | undefined,
): string {
  const params = new URLSearchParams(currentParams);
  const normalizedPage = Number.isSafeInteger(page) && page > 1 ? page : 1;

  if (normalizedPage === 1) {
    params.delete("page");
  } else {
    params.set("page", String(normalizedPage));
  }

  if (period) {
    params.set("period", period);
  } else {
    params.delete("period");
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
