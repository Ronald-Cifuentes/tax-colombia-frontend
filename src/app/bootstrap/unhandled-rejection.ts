import { notify } from '../../notifications'
import { translate as t } from '../texts'

export function handleUnhandledRejection(): void {
  notify('error', t('common.unexpectedError'))
}

export function registerUnhandledRejectionHandler(): void {
  globalThis.addEventListener('unhandledrejection', handleUnhandledRejection)
}
