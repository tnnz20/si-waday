import * as React from 'react';

export interface PaginationResolution {
  totalPages: number;
  safeCurrentPage: number;
}

/**
 * Resolve effective current page without allowing out-of-range clamping to
 * overwrite a filter-triggered reset back to page 1.
 */
export function resolvePaginationPage({
  currentPage,
  totalItems,
  pageSize,
  filterChanged,
}: {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  filterChanged: boolean;
}): PaginationResolution {
  const totalPages = Math.ceil(totalItems / pageSize);
  const basePage = filterChanged ? 1 : currentPage;
  const safeCurrentPage = totalPages > 0 ? Math.min(basePage, totalPages) : 1;

  return { totalPages, safeCurrentPage };
}

/**
 * Shared client pagination hook that resets to page 1 whenever the serialized filter key changes.
 */
export function useTicketTablePagination<T>(items: T[], filterKey: string, pageSize = 10) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [prevFilterKey, setPrevFilterKey] = React.useState(filterKey);

  const filterChanged = prevFilterKey !== filterKey;
  if (filterChanged) {
    setPrevFilterKey(filterKey);
  }

  const { totalPages, safeCurrentPage } = resolvePaginationPage({
    currentPage,
    totalItems: items.length,
    pageSize,
    filterChanged,
  });

  if (safeCurrentPage !== currentPage) {
    setCurrentPage(safeCurrentPage);
  }

  const paginatedItems = React.useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safeCurrentPage, pageSize]);

  return {
    currentPage: safeCurrentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
  };
}
