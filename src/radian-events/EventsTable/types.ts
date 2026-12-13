import type { ReactNode } from 'react'
import type { EventCode, ReceivedDocumentPage } from '../types'

export interface EventsTableProps {
  page: ReceivedDocumentPage
  customerNit: string
  emptyMessage: string
  search?: ReactNode
  onPage: (page: number) => void
  onChanged: () => void
}

export interface EventColumn {
  code: EventCode
  done: 'acknowledged' | 'goodsReceived' | 'accepted' | 'rejected'
  tone: string
  title: string
}
