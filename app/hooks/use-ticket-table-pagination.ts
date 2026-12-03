import * as React from 'react';

/**
 * Shared client pagination hook that resets to page 1 whenever the serialized filter key changes.
 */
export function useTicketTablePagination<T>(items: T[], filterKey: string, pageSize = 10) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [prevFilterKey, setPrevFilterKey] = React.useState(filterKey);

  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setCurrentPage(1);
  }

  const totalPages = Math.ceil(items.length / pageSize);
  const safeCurrentPage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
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
