import type { LogColumn, LogEntry, PageItem, SortDirection, TableState } from './types'

export const PAGE_LENGTHS: readonly number[] = [10, 25, 50, 100]

export const DEFAULT_TABLE_STATE: TableState = {
  length: 10,
  column: 'date',
  direction: 'desc',
  search: '',
}

const MAX_PAGE_BUTTONS = 7

const EDGE_WINDOW = 4

const COLUMNS: readonly LogColumn[] = ['level', 'context', 'date', 'text']

export function filterEntries(entries: readonly LogEntry[], search: string): LogEntry[] {
  const needle = search.trim().toLowerCase()
  return entries.filter(entry =>
    COLUMNS.some(column => entry[column].toLowerCase().includes(needle))
  )
}

export function sortEntries(
  entries: readonly LogEntry[],
  column: LogColumn,
  direction: SortDirection
): LogEntry[] {
  const factor = direction === 'asc' ? 1 : -1
  return [...entries].sort((left, right) => left[column].localeCompare(right[column]) * factor)
}

export function pageItems(current: number, total: number): PageItem[] {
  if (total <= MAX_PAGE_BUTTONS) return Array.from({ length: total }, (_, index) => index + 1)
  if (current <= EDGE_WINDOW) return [1, 2, 3, 4, 5, 'trailing-gap', total]
  if (current > total - EDGE_WINDOW)
    return [1, 'leading-gap', total - 4, total - 3, total - 2, total - 1, total]
  return [1, 'leading-gap', current - 1, current, current + 1, 'trailing-gap', total]
}

export function parseTableState(stored: string | null): TableState {
  try {
    const value: Partial<TableState> = JSON.parse(stored ?? '{}')
    return {
      length: PAGE_LENGTHS.includes(Number(value.length))
        ? Number(value.length)
        : DEFAULT_TABLE_STATE.length,
      column: COLUMNS.includes(value.column as LogColumn)
        ? (value.column as LogColumn)
        : DEFAULT_TABLE_STATE.column,
      direction: value.direction === 'asc' ? 'asc' : 'desc',
      search: typeof value.search === 'string' ? value.search : '',
    }
  } catch {
    return DEFAULT_TABLE_STATE
  }
}
