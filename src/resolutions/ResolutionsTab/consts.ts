import type { EnvironmentKey } from './types'

export const TYPE_DOCUMENT_IDS = { invoice: [1, 2, 3, 4, 5, 12], support: [11, 13] } as const

export const ENVIRONMENT_IDS: Readonly<Record<EnvironmentKey, number>> = { hab: 2, prod: 1 }
