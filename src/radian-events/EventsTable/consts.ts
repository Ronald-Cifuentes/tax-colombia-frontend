import { translate as t } from '../texts'
import type { EventColumn } from './types'

export const RELOAD_DELAY_MILLISECONDS = 2000

export const EVENT_COLUMNS: readonly EventColumn[] = [
  { code: 1, done: 'acknowledged', tone: 'blue', title: t('events.acknowledgeTitle') },
  { code: 3, done: 'goodsReceived', tone: 'yellow', title: t('events.goodsTitle') },
  { code: 4, done: 'accepted', tone: 'green', title: t('events.acceptTitle') },
  { code: 2, done: 'rejected', tone: 'red', title: t('events.rejectTitle') },
]

export const STATUS_TONE = {
  accepted: 'green',
  rejected: 'red',
  received: 'yellow',
  acknowledged: 'blue',
  pending: 'black',
} as const
