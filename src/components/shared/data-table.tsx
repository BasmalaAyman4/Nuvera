'use client';
import { Button } from '@/components/ui/button';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Columns as ColumnsIcon,
  X,
  Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ColumnDef<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T, index: number) => React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  className?: string;
  hideable?: boolean;
  defaultVisible?: boolean;
}

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  searchPlaceholder?: string;
  searchFilter?: (item: T, query: string) => boolean;
  categoryFilterKey?: keyof T;
  categoryFilterOptions?: { label: string; value: string }[];
  categoryFilterPlaceholder?: string;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  emptyMessage?: React.ReactNode;
  onRowClick?: (item: T) => void;
  className?: string;
}

export function DataTable<T extends { id?: string | number }>({
  data,
  columns,
  searchPlaceholder = 'Search products...',
  searchFilter,
  categoryFilterKey,
  categoryFilterOptions,
  categoryFilterPlaceholder = 'Select...',
  pageSizeOptions = [10, 25, 50, 100],
  defaultPageSize = 50,
  emptyMessage = 'No records found.',
  onRowClick,
  className,
}: DataTableProps<T>) {
  // State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    () => {
      const initial: Record<string, boolean> = {};
      columns.forEach((c) => {
        initial[c.id] = c.defaultVisible !== false;
      });
      return initial;
    },
  );

  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const columnMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        columnMenuRef.current &&
        !columnMenuRef.current.contains(event.target as Node)
      ) {
        setShowColumnMenu(false);
      }
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setShowFilterMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered and sorted data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // Search filter
      if (search.trim()) {
        if (searchFilter) {
          if (!searchFilter(item, search.trim().toLowerCase())) return false;
        } else {
          const match = Object.values(item).some((val) =>
            String(val || '')
              .toLowerCase()
              .includes(search.trim().toLowerCase()),
          );
          if (!match) return false;
        }
      }

      // Category filter
      if (selectedCategory && categoryFilterKey) {
        const itemCat = String(item[categoryFilterKey] ?? '');
        if (itemCat !== selectedCategory) return false;
      }

      return true;
    });
  }, [data, search, searchFilter, selectedCategory, categoryFilterKey]);

  const sortedData = useMemo(() => {
    if (!sortColumn) return filteredData;
    const col = columns.find((c) => c.id === sortColumn);
    if (!col) return filteredData;

    return [...filteredData].sort((a, b) => {
      const key = col.accessorKey;
      const valA = key
        ? (a as Record<string, unknown>)[key as string]
        : (a as Record<string, unknown>)[sortColumn];
      const valB = key
        ? (b as Record<string, unknown>)[key as string]
        : (b as Record<string, unknown>)[sortColumn];

      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return sortDirection === 'asc' ? -1 : 1;
      if (strA > strB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortColumn, sortDirection, columns]);

  // Pagination calculations
  const totalRows = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safeCurrentPage, pageSize]);

  // Sort handler
  const handleSort = (columnId: string, sortable?: boolean) => {
    if (!sortable) return;
    if (sortColumn === columnId) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(columnId);
      setSortDirection('asc');
    }
  };

  // Visible columns count
  const activeColumnsCount = columns.filter(
    (c) => visibleColumns[c.id] !== false,
  ).length;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative min-w-[240px] flex-1 sm:w-72">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-border bg-white pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {search && (
              <Button
                variant="unstyled"
                type="button"
                onClick={() => {
                  setSearch('');
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
              >
                <X size={14} />
              </Button>
            )}
          </div>

          {/* Select Category Filter */}
          {categoryFilterOptions && categoryFilterOptions.length > 0 && (
            <div className="relative" ref={filterMenuRef}>
              <Button
                variant="unstyled"
                type="button"
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className="flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-foreground hover:border-primary/50 transition-all"
              >
                <Filter size={14} className="text-muted-foreground" />
                <span className="truncate max-w-[130px]">
                  {selectedCategory
                    ? categoryFilterOptions.find(
                        (o) => o.value === selectedCategory,
                      )?.label || selectedCategory
                    : categoryFilterPlaceholder}
                </span>
                <ChevronDown size={14} className="text-muted-foreground" />
              </Button>

              {showFilterMenu && (
                <div className="absolute left-0 z-50 mt-1.5 w-48 rounded-xl border border-border bg-white p-1.5 shadow-xl animate-in fade-in-50 zoom-in-95">
                  <Button
                    variant="unstyled"
                    type="button"
                    onClick={() => {
                      setSelectedCategory('');
                      setCurrentPage(1);
                      setShowFilterMenu(false);
                    }}
                    className={cn(
                      'w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors',
                      !selectedCategory
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted',
                    )}
                  >
                    All categories
                  </Button>
                  {categoryFilterOptions.map((opt) => (
                    <Button
                      variant="unstyled"
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(opt.value);
                        setCurrentPage(1);
                        setShowFilterMenu(false);
                      }}
                      className={cn(
                        'w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors',
                        selectedCategory === opt.value
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-foreground hover:bg-muted',
                      )}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Columns Toggle Button matching Image 1: [Columns 7/7] */}
        <div className="relative self-end sm:self-auto" ref={columnMenuRef}>
          <Button
            variant="unstyled"
            type="button"
            onClick={() => setShowColumnMenu(!showColumnMenu)}
            className="flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-sm font-medium text-foreground hover:border-primary/50 transition-all shadow-2xs"
          >
            <ColumnsIcon size={15} className="text-muted-foreground" />
            <span>Columns</span>
            <span className="rounded-md bg-blush/40 text-primary border border-blush px-1.5 py-0.2 text-xs font-semibold">
              {activeColumnsCount}/{columns.length}
            </span>
          </Button>

          {showColumnMenu && (
            <div className="absolute right-0 z-50 mt-1.5 w-52 rounded-2xl border border-border bg-white p-2.5 shadow-xl animate-in fade-in-50 zoom-in-95">
              <p className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Toggle Columns
              </p>
              <div className="mt-1 space-y-1">
                {columns.map((c) => {
                  const isChecked = visibleColumns[c.id] !== false;
                  return (
                    <label
                      key={c.id}
                      className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs text-foreground hover:bg-muted cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={c.hideable === false}
                        onChange={(e) => {
                          setVisibleColumns((prev) => ({
                            ...prev,
                            [c.id]: e.target.checked,
                          }));
                        }}
                        className="rounded border-border text-primary focus:ring-primary accent-primary"
                      />
                      <span>{c.header}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            {/* Header with tinted soft blush background from globals.css */}
            <thead className="bg-blush/25 border-b border-border text-[11px] font-semibold text-foreground uppercase tracking-wider select-none">
              <tr>
                {columns
                  .filter((c) => visibleColumns[c.id] !== false)
                  .map((column) => {
                    const isSorted = sortColumn === column.id;
                    return (
                      <th
                        key={column.id}
                        onClick={() => handleSort(column.id, column.sortable)}
                        className={cn(
                          'px-4 py-3.5 transition-colors whitespace-nowrap',
                          column.align === 'center' && 'text-center',
                          column.align === 'right' && 'text-right',
                          column.sortable && 'cursor-pointer hover:bg-blush/40',
                          column.className,
                        )}
                      >
                        <div
                          className={cn(
                            'inline-flex items-center gap-1.5',
                            column.align === 'right' && 'flex-row-reverse',
                            column.align === 'center' && 'justify-center',
                          )}
                        >
                          <span>{column.header}</span>
                          {column.sortable && (
                            <span className="text-muted-foreground">
                              {isSorted ? (
                                sortDirection === 'asc' ? (
                                  <ArrowUp
                                    size={13}
                                    className="text-primary font-bold"
                                  />
                                ) : (
                                  <ArrowDown
                                    size={13}
                                    className="text-primary font-bold"
                                  />
                                )
                              ) : (
                                <ArrowUpDown size={12} className="opacity-60" />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-border text-foreground">
              {paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={activeColumnsCount}
                    className="py-14 text-center text-sm text-muted-foreground"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, idx) => (
                  <tr
                    key={item.id ? String(item.id) : idx}
                    onClick={() => onRowClick?.(item)}
                    className={cn(
                      'transition-colors hover:bg-cream/40',
                      onRowClick && 'cursor-pointer',
                    )}
                  >
                    {columns
                      .filter((c) => visibleColumns[c.id] !== false)
                      .map((column) => {
                        const key = column.accessorKey;
                        const cellValue = key
                          ? (item as Record<string, unknown>)[key as string]
                          : (item as Record<string, unknown>)[column.id];
                        return (
                          <td
                            key={column.id}
                            className={cn(
                              'px-4 py-4 align-middle text-sm',
                              column.align === 'center' && 'text-center',
                              column.align === 'right' && 'text-right',
                              column.className,
                            )}
                          >
                            {column.cell
                              ? column.cell(item, idx)
                              : (cellValue as React.ReactNode)}
                          </td>
                        );
                      })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border bg-white px-5 py-4 text-xs text-muted-foreground">
          {/* Rows per page selector: [ 50 v ] */}
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="appearance-none rounded-xl border border-border bg-white py-1.5 pl-3 pr-7 text-xs font-medium text-foreground hover:border-primary/50 focus:border-primary focus:outline-hidden cursor-pointer"
              >
                {pageSizeOptions.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </div>

          {/* Records summary e.g. "200 rows · Page 1/4" */}
          <div className="font-medium text-foreground">
            {totalRows} {totalRows === 1 ? 'row' : 'rows'} · Page{' '}
            {safeCurrentPage}/{totalPages}
          </div>

          {/* Page navigation buttons: < 1 2 3 4 > with active brand circle */}
          <div className="flex items-center gap-1">
            <Button
              variant="unstyled"
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft size={16} />
            </Button>

            {/* Render page numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
              const isActive = pg === safeCurrentPage;
              if (
                pg === 1 ||
                pg === totalPages ||
                (pg >= safeCurrentPage - 1 && pg <= safeCurrentPage + 1)
              ) {
                return (
                  <Button
                    variant="unstyled"
                    key={pg}
                    type="button"
                    onClick={() => setCurrentPage(pg)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center transition-all',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-foreground hover:bg-muted',
                    )}
                  >
                    {pg}
                  </Button>
                );
              } else if (
                pg === safeCurrentPage - 2 ||
                pg === safeCurrentPage + 2
              ) {
                return (
                  <span key={pg} className="px-1 text-muted-foreground">
                    …
                  </span>
                );
              }
              return null;
            })}

            <Button
              variant="unstyled"
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
