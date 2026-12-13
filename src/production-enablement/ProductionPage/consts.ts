import type { TranslationKey } from '../texts'
import type { MainTab } from './types'

export const PRODUCTION_TAB_STORAGE_KEY = 'app-productiontab'

export const TAB_SWITCH_LOADER_MILLISECONDS = 700

export const MAIN_TABS: readonly {
  id: string
  label: TranslationKey
  icon: string
  enterprise?: boolean
}[] = [
  {
    id: 'invoice',
    label: 'enablement.tabInvoice',
    icon: '/production/factura-electronica-icon.svg',
  },
  {
    id: 'payroll',
    label: 'enablement.tabPayroll',
    icon: '/production/nomina-electronica-icon.svg',
    enterprise: true,
  },
  { id: 'support', label: 'enablement.tabSupport', icon: '/production/documento-soporte-icon.svg' },
  { id: 'event', label: 'enablement.tabEvent', icon: '/production/eventos-radian-icon.svg' },
  {
    id: 'pos',
    label: 'enablement.tabPos',
    icon: '/production/documentos-equivalentes-icon.svg',
    enterprise: true,
  },
]

export const FAMILY_LABEL: Readonly<Record<MainTab, TranslationKey>> = {
  invoice: 'enablement.familyInvoice',
  support: 'enablement.familySupport',
  event: 'enablement.familyEvent',
}

export const MAIN_TAB_IDS: readonly string[] = ['invoice', 'support', 'event']
