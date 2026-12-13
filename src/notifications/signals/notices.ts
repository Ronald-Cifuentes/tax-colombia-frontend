import { signal } from '@preact/signals-react'
import { DISPLAY_MILLISECONDS } from '../consts'
import type { Notice, NoticeTone } from '../types'

let lastId = 0

export const notices = signal<readonly Notice[]>([])

export function dismiss(id: number): void {
  notices.value = notices.value.filter(notice => notice.id !== id)
}

export function notify(
  tone: NoticeTone,
  text: string,
  milliseconds = DISPLAY_MILLISECONDS[tone]
): void {
  lastId += 1
  const id = lastId
  notices.value = [...notices.value, { id, tone, text }]
  setTimeout(() => dismiss(id), milliseconds)
}
