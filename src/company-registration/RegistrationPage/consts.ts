import type { IconType } from 'react-icons'
import { TbBuilding, TbFileText, TbReceipt, TbSend, TbServer2 } from 'react-icons/tb'
import type { TranslationKey } from '../texts'

export const STEP_TITLES: readonly TranslationKey[] = [
  'registration.stepCompany',
  'registration.stepCertificate',
  'registration.stepSoftware',
  'registration.stepResolution',
  'registration.stepInvoice',
]

export const FINISHED_STEP = 5

export const FINISH_REDIRECT_MILLISECONDS = 800

export const STEP_ICONS: readonly IconType[] = [
  TbBuilding,
  TbFileText,
  TbServer2,
  TbReceipt,
  TbSend,
]
