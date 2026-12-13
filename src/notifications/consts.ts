import type { NoticeTone } from './types'

export const DISPLAY_MILLISECONDS: Readonly<Record<NoticeTone, number>> = {
  success: 3000,
  info: 3000,
  warning: 5000,
  error: 5000,
}
