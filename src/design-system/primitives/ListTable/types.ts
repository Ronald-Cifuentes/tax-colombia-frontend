import type { ReactNode } from 'react'

export interface ListColumn<Row> {
  key: string
  label: string
  width: number
  render: (row: Row) => ReactNode
  pinned?: boolean
}

export interface ListTableProps<Row> {
  columns: readonly ListColumn<Row>[]
  rows: readonly Row[]
  rowKey: (row: Row) => string | number
  emptyText: string
  striped?: boolean
  label?: string
}
