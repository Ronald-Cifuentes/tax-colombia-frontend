export type LogColumn = 'level' | 'context' | 'date' | 'text'

export type SortDirection = 'asc' | 'desc'

export interface LogEntry {
  context: string
  level: string
  levelClass: string
  date: string
  text: string
  stack: string
}

export interface LogBook {
  files: readonly string[]
  currentFile: string | null
  entries: readonly LogEntry[] | null
}

export interface TableState {
  length: number
  column: LogColumn
  direction: SortDirection
  search: string
}

export type PageItem = number | 'leading-gap' | 'trailing-gap'
