export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface PageRange {
  from: number;
  to: number;
  total: number;
}

export function pageRange(page: Page<unknown> | null): PageRange {
  if (!page) return { from: 0, to: 0, total: 0 };
  const from = (page.page - 1) * page.pageSize + 1;
  return {
    from,
    to: Math.min(from + page.items.length - 1, page.totalCount),
    total: page.totalCount,
  };
}
