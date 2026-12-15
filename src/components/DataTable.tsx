import { useMemo, useState, type ReactNode } from 'react';
import { formatNumber } from '../numerals/format.js';
import { formatDate } from '../dates/format.js';
import { useArabicConfig } from '../provider.js';
import { truncateEnd } from '../bidi/truncate.js';

export interface Column<T> {
  key: string;
  header: string;
  /** Custom cell. When absent, `value` is formatted by the column's align. */
  render?: (row: T, index: number) => ReactNode;
  value?: (row: T) => string | number | Date | null;
  align?: 'start' | 'end' | 'numeric';
  sortable?: boolean;
  width?: string;
  /** Cut long text at this many characters, grapheme-safe. */
  truncateAt?: number;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  caption?: string;
  emptyMessage?: string;
  pageSize?: number;
  defaultSort?: { key: string; direction: 'asc' | 'desc' };
  className?: string;
}

type SortState = { key: string; direction: 'asc' | 'desc' } | null;

function compareValues(a: unknown, b: unknown): number {
  if (a === null || a === undefined) return b === null || b === undefined ? 0 : 1;
  if (b === null || b === undefined) return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'ar');
}

// Numbers in an Arabic table have two separate problems: the digit shapes and the
// column alignment. Both are solved here, and the column keeps the same edge for
// every row so a reader can compare amounts down the page.
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  emptyMessage = 'مفيش بيانات',
  pageSize,
  defaultSort,
  className,
}: DataTableProps<T>): JSX.Element {
  const config = useArabicConfig();
  const [sort, setSort] = useState<SortState>(defaultSort ?? null);
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const column = columns.find((entry) => entry.key === sort.key);
    if (!column?.value) return rows;
    const copy = [...rows];
    copy.sort((left, right) => {
      const result = compareValues(column.value?.(left), column.value?.(right));
      return sort.direction === 'asc' ? result : -result;
    });
    return copy;
  }, [rows, sort, columns]);

  const total = sorted.length;
  const pageCount = pageSize ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const safePage = Math.min(page, pageCount - 1);
  const visible = pageSize ? sorted.slice(safePage * pageSize, safePage * pageSize + pageSize) : sorted;
  const from = total === 0 ? 0 : safePage * (pageSize ?? total) + 1;
  const to = pageSize ? Math.min(total, (safePage + 1) * pageSize) : total;

  const toggleSort = (column: Column<T>) => {
    if (!column.sortable || !column.value) return;
    setSort((current) => {
      if (!current || current.key !== column.key) return { key: column.key, direction: 'asc' };
      return current.direction === 'asc' ? { key: column.key, direction: 'desc' } : null;
    });
  };

  const cellContent = (column: Column<T>, row: T, index: number): ReactNode => {
    if (column.render) return column.render(row, index);
    const raw = column.value?.(row) ?? null;
    if (raw === null) return <span className="aru-table__muted">—</span>;
    if (raw instanceof Date) return formatDate(raw, { numerals: config.numerals, calendar: config.calendar });
    if (typeof raw === 'number') {
      return (
        <span dir="ltr" className="aru-table__num">
          {formatNumber(raw, { numerals: config.numerals })}
        </span>
      );
    }
    return column.truncateAt ? truncateEnd(raw, column.truncateAt) : raw;
  };

  return (
    <div className={['aru-table__wrap', className].filter(Boolean).join(' ')}>
      <table className="aru-table">
        {caption ? <caption className="aru-table__caption">{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              const ariaSort = active ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : 'none';
              return (
                <th
                  key={column.key}
                  scope="col"
                  style={column.width ? { width: column.width } : undefined}
                  className={`aru-table__th aru-table__th--${column.align ?? 'start'}`}
                  aria-sort={column.sortable ? ariaSort : undefined}
                >
                  {column.sortable ? (
                    <button type="button" className="aru-table__sort" onClick={() => toggleSort(column)}>
                      <span>{column.header}</span>
                      <span className="aru-table__sortIcon" aria-hidden="true">
                        {active ? (sort?.direction === 'asc' ? '▲' : '▼') : '⇅'}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.length === 0 ? (
            <tr>
              <td className="aru-table__empty" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            visible.map((row, index) => (
              <tr key={getRowId(row)} className="aru-table__row">
                {columns.map((column) => (
                  <td key={column.key} className={`aru-table__td aru-table__td--${column.align ?? 'start'}`}>
                    {cellContent(column, row, index)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {pageSize && total > pageSize ? (
        <div className="aru-table__foot">
          <span className="aru-table__count">
            عرض {formatNumber(from, { numerals: config.numerals })}–{formatNumber(to, { numerals: config.numerals })} من{' '}
            {formatNumber(total, { numerals: config.numerals })}
          </span>
          <div className="aru-table__pager">
            <button
              type="button"
              className="aru-button aru-button--ghost aru-button--sm"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={safePage === 0}
            >
              السابق
            </button>
            <span className="aru-table__page">
              {formatNumber(safePage + 1, { numerals: config.numerals })} / {formatNumber(pageCount, { numerals: config.numerals })}
            </span>
            <button
              type="button"
              className="aru-button aru-button--ghost aru-button--sm"
              onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
              disabled={safePage >= pageCount - 1}
            >
              التالي
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
