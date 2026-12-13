import { translate as t } from '../texts'
import { toWire } from '../../api-client'

export const STEPS = {
  invoice: [
    t('enablement.stepSoftware'),
    t('enablement.stepHabilitation'),
    t('enablement.stepProduction'),
    t('enablement.stepRanges'),
  ],
  support: [
    t('enablement.stepSoftware'),
    t('enablement.stepHabilitation'),
    t('enablement.stepEnvironment'),
    t('enablement.stepRanges'),
  ],
} as const

export const HABILITATION_PREFILL = toWire({
  prefix: 'SETP',
  resolution: '18760000001',
  resolutionDate: '2019-01-19',
  technicalKey: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
  from: '990000000',
  to: '995000000',
  dateFrom: '2019-01-19',
  dateTo: '2030-01-19',
})

export const DEFAULT_TYPE_DOCUMENT = { invoice: 1, support: 11 } as const

export const SALES_INVOICE_TYPE = [1]
