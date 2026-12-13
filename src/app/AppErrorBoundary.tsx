import type { FC, ReactNode } from 'react'
import { ErrorBoundary } from '../design-system'
import { translate as t } from './texts'

export const AppErrorBoundary: FC<{ children: ReactNode }> = ({ children }) => (
  <ErrorBoundary title={t('common.somethingFailed')} reloadLabel={t('common.reload')}>
    {children}
  </ErrorBoundary>
)
