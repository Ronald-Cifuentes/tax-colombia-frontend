import type { LogEntry } from './types'
import {
  DEFAULT_TABLE_STATE,
  filterEntries,
  pageItems,
  parseTableState,
  sortEntries,
} from './table'

const entry = (level: string, date: string, text: string): LogEntry => ({
  context: 'local',
  level,
  levelClass: 'info',
  date,
  text,
  stack: '',
})

describe('filterEntries', () => {
  it('matches the search in any column, ignoring case', () => {
    const entries = [entry('error', '2026-12-11', 'Falla SQL'), entry('debug', '2026-12-10', 'ok')]

    expect(filterEntries(entries, 'sql')).toEqual([entries[0]])
    expect(filterEntries(entries, ' DEBUG ')).toEqual([entries[1]])
    expect(filterEntries(entries, '')).toEqual(entries)
  })
})

describe('sortEntries', () => {
  it('orders by the chosen column in both directions', () => {
    const entries = [entry('b', '2', 'x'), entry('a', '1', 'y')]

    expect(sortEntries(entries, 'date', 'asc').map(item => item.date)).toEqual(['1', '2'])
    expect(sortEntries(entries, 'level', 'desc').map(item => item.level)).toEqual(['b', 'a'])
  })
})

describe('pageItems', () => {
  it('lists every page when they fit', () => {
    expect(pageItems(1, 3)).toEqual([1, 2, 3])
  })

  it('collapses distant pages like DataTables', () => {
    expect(pageItems(2, 13)).toEqual([1, 2, 3, 4, 5, 'trailing-gap', 13])
    expect(pageItems(12, 13)).toEqual([1, 'leading-gap', 9, 10, 11, 12, 13])
    expect(pageItems(7, 13)).toEqual([1, 'leading-gap', 6, 7, 8, 'trailing-gap', 13])
  })
})

describe('parseTableState', () => {
  it('restores a valid saved state', () => {
    expect(
      parseTableState('{"length":25,"column":"level","direction":"asc","search":"sql"}')
    ).toEqual({
      length: 25,
      column: 'level',
      direction: 'asc',
      search: 'sql',
    })
  })

  it('falls back to defaults for missing, invalid or corrupt state', () => {
    expect(parseTableState(null)).toEqual(DEFAULT_TABLE_STATE)
    expect(parseTableState('{"length":7,"column":"x","direction":"up","search":3}')).toEqual(
      DEFAULT_TABLE_STATE
    )
    expect(parseTableState('{roto')).toEqual(DEFAULT_TABLE_STATE)
  })
})
