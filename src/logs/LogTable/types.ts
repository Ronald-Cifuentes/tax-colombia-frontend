import type { AriaAttributes } from 'react'
import type { IconType } from 'react-icons'
import type { LogEntry, SortDirection } from '../types'

export interface LogTableProps {
  entries: readonly LogEntry[]
}

export type SortState = SortDirection | 'none'

export interface SortIndicator {
  Icon: IconType
  ariaSort: AriaAttributes['aria-sort']
}
