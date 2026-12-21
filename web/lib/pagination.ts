export type PaginationItem = number | "ellipsis";

export function getPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 0) return [];
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

  const current = Math.min(Math.max(currentPage, 1), totalPages);
  const pages = new Set([1, totalPages]);

  for (let page = Math.max(2, current - 1); page <= Math.min(totalPages - 1, current + 1); page += 1) {
    pages.add(page);
  }

  const sortedPages = [...pages].sort((a, b) => a - b);
  const items: PaginationItem[] = [];

  for (const [index, page] of sortedPages.entries()) {
    const previousPage = sortedPages[index - 1];
    if (previousPage !== undefined) {
      const gap = page - previousPage;
      if (gap === 2) items.push(previousPage + 1);
      if (gap > 2) items.push("ellipsis");
    }
    items.push(page);
  }

  return items;
}
