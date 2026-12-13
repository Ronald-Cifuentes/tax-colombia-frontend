import { readValidated } from '../../storage'
import { MAIN_TAB_IDS, PRODUCTION_TAB_STORAGE_KEY } from './consts'
import type { MainTab } from './types'

export function initialFamily(family: MainTab | undefined): MainTab {
  return (
    family ??
    readValidated(PRODUCTION_TAB_STORAGE_KEY, (value): value is MainTab =>
      MAIN_TAB_IDS.includes(value)
    ) ??
    'invoice'
  )
}
