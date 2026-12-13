export type EnablementScope = 'invoice' | 'support' | 'event'

export type ProcessStep = 1 | 2 | 3

export interface ProcessAnswer {
  success?: boolean
  error?: string
  zipkey?: string
}

export interface NumberingRange {
  prefix: string
  resolutionNumber: string
  resolutionDate: string
  fromNumber: string
  toNumber: string
  validDateFrom: string
  validDateTo: string
  technicalKey: string
}

export interface NumberingRangeResult {
  ranges: readonly NumberingRange[]
  description: string
}

export type StepState =
  { status: 'idle' } | { status: 'loading' } | { status: 'success' | 'error'; message: string }

export type RangeState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'message'; text: string }
  | { kind: 'ready'; result: NumberingRangeResult }
